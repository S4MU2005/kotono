import { z } from "zod";
import { keys, readDeck, latest } from "./practice";
const key = z.string().refine((k) => keys.includes(k));
export const snapshot = z.object({
  version: z.literal(2),
  cards: z.record(key, z.unknown()).transform((v, ctx) => {
    try {
      return readDeck(JSON.stringify(v));
    } catch {
      ctx.addIssue({ code: "custom", message: "Invalid practice history" });
      return z.NEVER;
    }
  }),
  marks: z.record(key, z.object({ on: z.boolean(), at: z.iso.datetime() })),
});
export type Notebook = z.output<typeof snapshot>;
export function merge(a: Notebook, b: Notebook): Notebook {
  const marks = { ...a.marks };
  for (const [id, mark] of Object.entries(b.marks)) {
    if (!marks[id] || Date.parse(mark.at) > Date.parse(marks[id].at))
      marks[id] = mark;
  }
  return { version: 2, cards: latest(a.cards, b.cards), marks };
}
