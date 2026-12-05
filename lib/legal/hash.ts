import "server-only";
import { createHash } from "node:crypto";

/** SHA-256 of a consent text — stored with each record as proof of the exact wording. */
export const textHash = (text: string) => createHash("sha256").update(text, "utf8").digest("hex").slice(0, 16);
