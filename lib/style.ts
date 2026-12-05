import type { CSSProperties } from "react";

/** Stagger delay for `.reveal` elements, e.g. style={d(".12s")}. */
export const d = (delay: string) => ({ "--d": delay }) as CSSProperties;
