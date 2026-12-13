/** Trilhas por objetivo (docs/STRATEGY_REVISION.md §4.1). Arquivo leve: pode ir ao navegador. */
export const TRACKS = ["travel", "culture", "study"] as const;
export type Track = (typeof TRACKS)[number];
