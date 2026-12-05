#!/usr/bin/env bash
# One-time setup for making the demo call's audio offline with Mithi v1 Flash.
#
#   bash scripts/mithi/setup.sh          (then: npm run voices)
#
# Everything goes into ONE folder — $MITHI_HOME, by default ~/.cache/thunai-mithi
# (about 1.5 GB). Nothing is installed system-wide; delete the folder to undo.
#
#   1. micromamba, and from conda-forge: Python 3.12, PyTorch (CPU) and ffmpeg.
#      conda-forge still builds current PyTorch for Intel Macs (PyPI stopped at 2.2).
#   2. Mithi v1 Flash from its original publisher (Oomni), pinned to the revision
#      that was reviewed for this project, every weight file checked against its
#      published SHA-256. (ankur-mourya-2026/mithi-v1-flash is a byte-identical copy.)
#   3. The model's Python packages (its requirements.txt) and spaCy's small English
#      model, which its English pronouncer needs.
#
# Licences: the model is Apache-2.0 (keep its LICENSE and credits with any copy).
set -euo pipefail

HOME_DIR="${MITHI_HOME:-$HOME/.cache/thunai-mithi}"
REPO="Oomni/mithi-v1-flash"
REV="94bc455ae91679460cad7a5d3d30b7baf9c1cf13"
MODEL="$HOME_DIR/mithi-v1-flash"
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

echo "→ 1/3  Python, PyTorch, ffmpeg and sentencepiece (conda-forge) in $ENV"
if [ ! -x "$MM" ]; then
  curl -fsSL "https://micro.mamba.pm/api/micromamba/$PLAT/latest" | tar -xj -C "$HOME_DIR" bin/micromamba
fi
# Ready-built from conda-forge: PyPI has no Intel-Mac build of current PyTorch, nor of
# sentencepiece (pip would need cmake and a compiler). Re-running only adds what's missing.
CONDA_PKGS=("python=3.12" "pytorch>=2.4" ffmpeg "sentencepiece>=0.2")
if [ ! -x "$PY" ]; then
  "$MM" create -y -p "$ENV" -c conda-forge "${CONDA_PKGS[@]}"
else
  "$MM" install -y -p "$ENV" -c conda-forge "${CONDA_PKGS[@]}"
fi
"$PY" -m pip install --quiet --upgrade pip "huggingface_hub>=0.26"

echo "→ 2/3  Mithi v1 Flash ($REPO @ ${REV:0:7}) in $MODEL"
"$PY" - "$REPO" "$REV" "$MODEL" <<'PYEOF'
import sys
from huggingface_hub import snapshot_download
repo, rev, out = sys.argv[1:4]
snapshot_download(repo, revision=rev, local_dir=out, ignore_patterns=["samples/*", "assets/*", "*.mp4"])
PYEOF
( cd "$MODEL" && shasum -a 256 -c - <<'SUMS'
4a5e3d638d4ee403365d05883c26745463407cb993f32b0b9929d674b956c5e2  decoder.safetensors
839472b327c09e1d68d235c654e20e1ebe9d0101f41b9bc22f31fe9032f6ff9c  indic_encoder/model.safetensors
5aafbba764e27ff63fad04dbb5a297cc00fb01cb63b29a0efcd4a532a8d3aa54  indic_encoder/old2new.npy
3a1173c2b6e144a02c001e289a05b5dbefddf247c50d4dcf42633158b2968fcb  indic_encoder/spiece.model
2b7c4d5cf33d657d5e72b47f48adce38942c3d66a6cc9a960319de951b34adaf  voices.safetensors
7498ffb5b9eb39e9d8baedff0f8cbb67070e6f0c144eea91c61ebcae5c7e61e2  writer.safetensors
SUMS
)
echo "$REPO@$REV" > "$MODEL/.thunai-source"

echo "→ 3/3  The model's Python packages"
# PyTorch from step 1 already satisfies requirements.txt's torch>=2.4, so pip keeps it.
"$PY" -m pip install --quiet -r "$MODEL/requirements.txt"
"$PY" -m spacy download en_core_web_sm >/dev/null

echo
echo "Ready. npm run build now makes the demo audio before building (or run: npm run voices)."
