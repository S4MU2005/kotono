export const COMPETENCES = [
  "vocabulary",
  "grammar",
  "reading",
  "writing",
  "listening",
  "conversation",
  "pronunciation",
] as const;
export type Competence = (typeof COMPETENCES)[number];
