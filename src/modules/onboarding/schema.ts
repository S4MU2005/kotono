import { z } from "zod";

export const GOALS = [
  { id: "travel", label: "Viajar" },
  { id: "culture", label: "Entender anime, dramas, música" },
  { id: "friends", label: "Conversar e fazer amizades" },
  { id: "study_work", label: "Estudar ou trabalhar" },
  { id: "exam", label: "Passar no JLPT ou TOPIK" },
  { id: "live", label: "Morar no país" },
] as const;

export const MOTIVATIONS = [
  { id: "anime_manga", label: "Anime e mangá" },
  { id: "kpop_kdrama", label: "K-pop e K-dramas" },
  { id: "games", label: "Jogos" },
  { id: "food", label: "Comida" },
  { id: "family", label: "Família ou ascendência" },
  { id: "career", label: "Carreira" },
  { id: "challenge", label: "Desafio pessoal" },
] as const;

export const DAILY_MINUTES = [5, 10, 15, 20, 30] as const;

export const LEVELS = [
  { id: "zero", label: "Nunca estudei" },
  { id: "script", label: "Sei ler o alfabeto (kana ou Hangul)" },
  { id: "basic", label: "Sei o básico (me apresentar, frases simples)" },
] as const;

export const onboardingSchema = z.object({
  language: z.enum(["ja", "ko"]),
  goal: z.enum(GOALS.map((g) => g.id) as [string, ...string[]]).nullable(),
  motivations: z.array(z.enum(MOTIVATIONS.map((m) => m.id) as [string, ...string[]])).max(MOTIVATIONS.length),
  dailyMinutes: z.number().int().refine((n) => (DAILY_MINUTES as readonly number[]).includes(n), "Tempo inválido"),
  selfLevel: z.enum(LEVELS.map((l) => l.id) as [string, ...string[]]).nullable(),
  /** Idioma das explicações (pode ser diferente do da interface). */
  instructionLocale: z.enum(["pt-BR", "en"]),
  timezone: z
    .string()
    .max(64)
    .refine((tz) => {
      try {
        new Intl.DateTimeFormat("en", { timeZone: tz });
        return true;
      } catch {
        return false;
      }
    }, "Fuso inválido"),
});

export type OnboardingInput = z.infer<typeof onboardingSchema>;
