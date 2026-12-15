import type { Course } from "../src/modules/content/schema";

/** Campos dos exercícios em que a unidade 1 guarda uma opção ou pergunta como texto simples em português. */
const PLAIN_FIELDS = new Set(["text", "question"]);

/**
 * Completa o inglês dos textos que só têm português. Um texto sem tradução fica como está,
 * e o teste de qualidade do conteúdo acusa.
 */
export function withEnglish(course: Course, english: Record<string, string>): Course {
  const visit = (value: unknown, field: string, inPayload: boolean): unknown => {
    if (typeof value === "string") return inPayload && PLAIN_FIELDS.has(field) && english[value] ? { "pt-BR": value, en: english[value] } : value;
    if (Array.isArray(value)) return value.map((v) => visit(v, field, inPayload));
    if (!value || typeof value !== "object") return value;
    const obj = value as Record<string, unknown>;
    if (typeof obj["pt-BR"] === "string") return obj.en || !english[obj["pt-BR"]] ? obj : { ...obj, en: english[obj["pt-BR"]] };
    return Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, visit(v, k, inPayload || k === "payload")]));
  };
  return visit(course, "", false) as Course;
}
