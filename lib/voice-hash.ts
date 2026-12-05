/** Short, stable fingerprint of text (FNV-1a, 32-bit) — detects demo audio made from older wording.
 *  Shared by the browser (lib/demo-audio.ts) and scripts/generate-demo-audio.mjs. */
export function textHash(text: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, "0");
}
