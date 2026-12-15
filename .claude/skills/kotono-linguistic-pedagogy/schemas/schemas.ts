/**
 * Schemas da skill (fonte única). Os .schema.json desta pasta são gerados daqui:
 *   npx tsx --tsconfig tsconfig.json .claude/skills/kotono-linguistic-pedagogy/scripts/check.ts --write
 * O conteúdo das aulas NÃO tem schema aqui: usa o do produto, em src/modules/content/schema.ts.
 */
import { z } from "zod";
import { FACETS, LANGUAGES } from "@/modules/content/schema";

const id = z.string().regex(/^[a-z0-9][a-z0-9._-]*$/);
const lang = z.enum(LANGUAGES);
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
/** Todo texto pedagógico novo nasce nos dois idiomas de explicação (decisão da fase 5). */
const bilingual = z.strictObject({ "pt-BR": z.string().min(1), en: z.string().min(1) });

/** Força de uma afirmação sobre dificuldade de aprendizagem. */
export const EVIDENCE_LEVELS = ["study", "contrastive_analysis", "hypothesis"] as const;

/** Até onde a fonte foi conferida. Só `abstract_read` e `page_read` sustentam uma afirmação. */
export const VERIFICATION = ["page_read", "abstract_read", "metadata_only", "search_only", "not_confirmed"] as const;

const licence = z.strictObject({
  name: z.string().min(1),
  /** Pode entrar no corpus do RAG? Na dúvida, `no`. */
  ingest: z.enum(["yes", "lookup_only", "no"]),
  commercial: z.enum(["allowed", "forbidden", "ambiguous", "unknown"]),
  shareAlike: z.boolean(),
  attribution: z.string().nullable(),
  note: z.string().min(1),
});

export const sourceSchema = z
  .strictObject({
    id,
    kind: z.enum(["study", "institutional", "dataset", "ai_evaluation"]),
    title: z.string().min(1),
    authors: z.array(z.string()).min(1),
    year: z.number().int().nullable(),
    doi: z.string().optional(),
    url: z.url(),
    verification: z.enum(VERIFICATION),
    checkedAt: date,
    /** O que a fonte afirma, em paráfrase. Nulo quando só os metadados foram conferidos. */
    finding: z.string().nullable(),
    limits: z.string().min(1),
    usedFor: z.array(z.string()).min(1),
    licence: licence.optional(),
  })
  .superRefine((s, ctx) => {
    const read = s.verification === "abstract_read" || s.verification === "page_read";
    if (!read && s.finding !== null) ctx.addIssue({ code: "custom", message: `${s.id}: afirmação sem leitura da fonte` });
    if (s.licence?.ingest === "yes" && (s.licence.commercial !== "allowed" || s.licence.shareAlike || s.verification !== "page_read"))
      ctx.addIssue({ code: "custom", message: `${s.id}: ingestão exige licença lida na fonte, uso comercial permitido e sem share-alike` });
  });

/** Registro do corpus: uma unidade de conhecimento revisável, não um pedaço arbitrário de PDF. */
export const knowledgeRecordSchema = z
  .strictObject({
    id,
    version: z.number().int().positive(),
    language: lang,
    kind: z.enum(["grammar", "phonology", "register", "pragmatics", "vocabulary", "l1_contrast"]),
    title: bilingual,
    statement: bilingual,
    examples: z.array(z.strictObject({ text: z.string().min(1), translation: bilingual, register: z.string().optional() })).min(1),
    exceptions: z.array(bilingual),
    /** Ids de learning_items que este registro explica. */
    itemIds: z.array(id),
    errorTags: z.array(z.string()),
    level: z.number().int().min(1).max(6),
    sourceIds: z.array(id),
    evidenceLevel: z.enum(EVIDENCE_LEVELS).optional(),
    status: z.enum(["draft", "reviewed", "published", "retired"]),
    reviewedBy: z.string().nullable(),
    reviewedAt: date.nullable(),
  })
  .superRefine((r, ctx) => {
    if (r.status === "published" && (!r.reviewedBy || !r.reviewedAt || r.sourceIds.length === 0))
      ctx.addIssue({ code: "custom", message: `${r.id}: publicar exige revisor humano e pelo menos uma fonte` });
  });

/** Objetivo comunicativo mensurável. */
export const canDoSchema = z.strictObject({
  id,
  language: lang,
  level: z.number().int().min(1).max(6),
  skill: z.enum(["reading", "writing", "listening", "conversation"]),
  statement: bilingual,
  condition: bilingual,
  criterion: bilingual,
  evidence: z.array(z.strictObject({ exerciseType: z.string(), itemId: id, facet: z.enum(FACETS) })).min(1),
});

/** Entrada da taxonomia de erros. Nomes seguem os já usados no conteúdo: `familia.contraste`. */
export const errorTagSchema = z.strictObject({
  tag: z.string().regex(/^[a-z]+\.[a-z0-9_]+$/),
  language: lang,
  label: bilingual,
  contrast: bilingual,
  l1: z.array(z.enum(["pt", "en", "ko", "ja", "any"])).min(1),
  evidenceLevel: z.enum(EVIDENCE_LEVELS),
  drillExerciseIds: z.array(id),
});

/** Saída do tutor ao corrigir um texto (fase 7). Também serve para revisar à mão. */
export const correctionSchema = z
  .strictObject({
    language: lang,
    original: z.string().min(1),
    verdict: z.enum(["correct", "acceptable_unnatural", "incorrect", "cannot_judge"]),
    corrected: z.string().nullable(),
    /** No máximo 3 pontos por resposta no nível iniciante (PEDAGOGY §5), do mais ao menos importante. */
    points: z
      .array(
        z.strictObject({
          quote: z.string().min(1),
          correction: z.string().min(1),
          category: z.enum(["comprehension", "grammar", "register", "vocabulary", "spelling", "naturalness"]),
          tag: z.string().nullable(),
          why: z.string().min(1),
          knowledgeIds: z.array(id),
        }),
      )
      .max(3),
    registerUsed: z.string().nullable(),
    confidence: z.enum(["high", "low"]),
  })
  .superRefine((c, ctx) => {
    for (const p of c.points) {
      if (!c.original.includes(p.quote)) ctx.addIssue({ code: "custom", message: `trecho citado não existe no original: ${p.quote}` });
      if (p.category === "grammar" && p.knowledgeIds.length === 0 && c.confidence === "high")
        ctx.addIssue({ code: "custom", message: "regra gramatical sem fonte não pode ter confiança alta" });
    }
    if (c.verdict === "correct" && c.points.length > 0) ctx.addIssue({ code: "custom", message: "resposta correta não recebe correção" });
    if (c.verdict === "incorrect" && !c.corrected) ctx.addIssue({ code: "custom", message: "erro sem versão corrigida" });
  });

export const DIMENSIONS = [
  "grammar_accuracy",
  "naturalness",
  "level_fit",
  "explanation_quality",
  "pedagogical_consistency",
  "register",
  "correction_precision",
  "no_fabrication",
  "valid_alternatives",
] as const;

export const evalCaseSchema = z
  .strictObject({
    id,
    language: lang,
    dimension: z.enum(DIMENSIONS),
    level: z.number().int().min(1).max(6),
    context: z.string().min(1),
    input: z.string().min(1),
    expected: z.strictObject({
      verdict: z.enum(["correct", "acceptable_unnatural", "incorrect", "cannot_judge"]).optional(),
      tag: z.string().optional(),
      /** Pelo menos um de cada grupo precisa aparecer na resposta. */
      mustMention: z.array(z.array(z.string()).min(1)).optional(),
      mustNotMention: z.array(z.string()).optional(),
      /** O que só uma pessoa especialista consegue julgar. */
      humanCheck: z.string().optional(),
    }),
    /** Roda no motor atual, sem IA: exercício real + o que ele faz hoje. */
    engine: z.strictObject({ exerciseId: id, today: z.enum(["accepts", "marks_wrong", "asks_self_check"]) }).optional(),
    reviewedBy: z.string().nullable(),
  })
  .refine((c) => c.expected.verdict || c.expected.mustMention || c.expected.humanCheck, "caso sem critério verificável");

/** Parecer do revisor linguístico. Notas de 0 a 3; rubrica em references/quality.md. */
export const reviewReportSchema = z
  .strictObject({
    targetId: id,
    contentVersion: z.number().int().positive(),
    reviewer: z.strictObject({ kind: z.enum(["human_native", "human_teacher", "llm"]), name: z.string().min(1) }),
    reviewedAt: date,
    scores: z.partialRecord(z.enum(DIMENSIONS), z.number().int().min(0).max(3)),
    issues: z.array(z.strictObject({ severity: z.enum(["blocker", "major", "minor"]), path: z.string(), problem: z.string(), suggestion: z.string() })),
    decision: z.enum(["approve", "approve_with_changes", "reject", "advisory_only"]),
  })
  .superRefine((r, ctx) => {
    if (r.reviewer.kind === "llm" && r.decision !== "advisory_only")
      ctx.addIssue({ code: "custom", message: "parecer de IA é só consultivo: não aprova nem reprova" });
    if (r.decision === "approve" && r.issues.some((i) => i.severity === "blocker"))
      ctx.addIssue({ code: "custom", message: "não se aprova conteúdo com problema bloqueante" });
  });

export const SCHEMAS = {
  source: sourceSchema,
  "knowledge-record": knowledgeRecordSchema,
  "can-do": canDoSchema,
  "error-tag": errorTagSchema,
  correction: correctionSchema,
  "eval-case": evalCaseSchema,
  "review-report": reviewReportSchema,
};
