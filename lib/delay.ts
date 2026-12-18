import type { CSSProperties } from "react";

// Entrance delay for the hero ".up" animation, e.g. style={d(".15s")}
export const d = (delay: string) => ({ "--d": delay }) as CSSProperties;
