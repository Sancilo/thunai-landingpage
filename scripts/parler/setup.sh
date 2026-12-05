#!/usr/bin/env bash
# One-time setup for making the demo call's audio offline with AI4Bharat's Indic Parler-TTS.
#
#   npm run voices:setup          (then: npm run build — or npm run voices)
#
# Everything goes into ONE folder — $PARLER_HOME, by default ~/.cache/thunai-parler
# (about 6 GB). Nothing is installed system-wide; delete the folder to undo.
#
#   1. micromamba, and from conda-forge: Python 3.12, PyTorch + torchaudio (CPU), librosa,
#      sentencepiece and ffmpeg — ready-built, including for Intel Macs (PyPI has no current
#      Intel-Mac PyTorch / torchaudio).
#   2. parler-tts (Hugging Face) and Descript's audiotools, pinned to reviewed commits.
#   3. The model, ai4bharat/indic-parler-tts (Apache-2.0, 3.75 GB), pinned to a revision,
#      and the public flan-t5 tokenizer it uses to read voice descriptions.
#
# The model is GATED on Hugging Face. Once, before step 3:
#   a) sign in at huggingface.co and accept the terms on
#      https://huggingface.co/ai4bharat/indic-parler-tts (approved automatically)
#   b) create a "Read" token at https://huggingface.co/settings/tokens
#   c) run:  ~/.cache/thunai-parler/env/bin/hf auth login      and paste the token.
#      It stays on this Mac (~/.cache/huggingface); this project never reads or stores it.
# Re-running this script skips whatever is already done.
set -euo pipefail

HOME_DIR="${PARLER_HOME:-$HOME/.cache/thunai-parler}"
REPO="ai4bharat/indic-parler-tts"
REV="660bc53c64ae83150613264111708a0465211237"
PARLER_GIT="git+https://github.com/huggingface/parler-tts.git@d108732cd57788ec86bc857d99a6cabd66663d68"
AUDIOTOOLS_GIT="git+https://github.com/descriptinc/audiotools@348ebf2034ce24e2a91a553e3171cb00c0c71678"
MODEL="$HOME_DIR/indic-parler-tts"
ENV="$HOME_DIR/env"
PY="$ENV/bin/python"

case "$(uname -s)-$(uname -m)" in
  Darwin-x86_64)  PLAT=osx-64 ;;
  Darwin-arm64)   PLAT=osx-arm64 ;;
  Linux-x86_64)   PLAT=linux-64 ;;
  Linux-aarch64)  PLAT=linux-aarch64 ;;
  *) echo "This setup supports macOS and Linux only." >&2; exit 1 ;;
esac

mkdir -p "$HOME_DIR"
export MAMBA_ROOT_PREFIX="$HOME_DIR/mamba"
MM="$HOME_DIR/bin/micromamba"

echo "→ 1/3  Python, PyTorch, torchaudio, librosa, ffmpeg (conda-forge) in $ENV"
if [ ! -x "$MM" ]; then
  curl -fsSL "https://micro.mamba.pm/api/micromamba/$PLAT/latest" | tar -xj -C "$HOME_DIR" bin/micromamba
fi
CONDA_PKGS=("python=3.12" pytorch torchaudio librosa "sentencepiece>=0.2" ffmpeg scipy matplotlib "protobuf>=4,<5")
if [ ! -x "$PY" ]; then
  "$MM" create -y -p "$ENV" -c conda-forge "${CONDA_PKGS[@]}"
else
  "$MM" install -y -p "$ENV" -c conda-forge "${CONDA_PKGS[@]}"
fi

echo "→ 2/3  parler-tts and audiotools (pinned commits)"
"$PY" -m pip install --quiet --upgrade pip
# PyTorch / torchaudio from step 1 already satisfy these, so pip keeps them.
# parler-tts names audiotools by an unpinned GitHub URL, which pip treats as a different
# package from the pinned one — so: pinned audiotools first, then parler-tts' other
# requirements (from its setup.py), then parler-tts itself without re-resolving.
"$PY" -m pip install --quiet "descript-audiotools @ $AUDIOTOOLS_GIT"
"$PY" -m pip install --quiet "transformers==4.46.1" "descript-audio-codec" "protobuf>=4,<5" "huggingface_hub[cli]>=0.34,<1"
"$PY" -m pip install --quiet --no-deps "parler-tts @ $PARLER_GIT"
"$PY" -c "import parler_tts" 2>/dev/null || { echo "parler-tts did not import" >&2; exit 1; }

echo "→ 3/3  $REPO @ ${REV:0:7} in $MODEL"
if ! "$PY" - "$REPO" "$REV" "$MODEL" <<'PYEOF'
import json, os, sys
from huggingface_hub import snapshot_download
from huggingface_hub.errors import GatedRepoError, HfHubHTTPError
repo, rev, out = sys.argv[1:4]
try:
    snapshot_download(repo, revision=rev, local_dir=out)
except (GatedRepoError, HfHubHTTPError) as e:
    if "401" in str(e) or "403" in str(e) or isinstance(e, GatedRepoError):
        sys.exit(2)
    raise
# the public tokenizer the model reads its voice descriptions with
name = json.load(open(os.path.join(out, "config.json")))["text_encoder"]["_name_or_path"]
snapshot_download(name, local_dir=os.path.join(out, "description-tokenizer"),
                  allow_patterns=["*.json", "spiece.model", "*.txt"])
print(f"  description tokenizer: {name}")
PYEOF
then
  cat >&2 <<MSG

The model is gated on Hugging Face and this Mac isn't signed in (or hasn't accepted its terms).
  1. Sign in at https://huggingface.co and accept the terms on https://huggingface.co/$REPO
  2. Create a "Read" token at https://huggingface.co/settings/tokens
  3. Run:  $ENV/bin/hf auth login     (paste the token — it stays on this Mac)
  4. Run this setup again:  npm run voices:setup
MSG
  exit 2
fi
echo "$REPO@$REV" > "$MODEL/.thunai-source"

echo
echo "Ready. npm run build now makes the demo audio before building (or run: npm run voices)."
