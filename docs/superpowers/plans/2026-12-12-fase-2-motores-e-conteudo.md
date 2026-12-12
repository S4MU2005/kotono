# Fase 2 — Conteúdo e motores: plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Motores de aprendizagem testados (correção de respostas, 12 exercícios, FSRS, domínio, aulas), o conteúdo da unidade 1 de japonês e de coreano em dados validados, o conteúdo carregado no Supabase e uma página que roda uma aula de ponta a ponta gravando tentativas e revisões.

**Architecture:** Lógica pura em `src/modules/{content,exercises,learning,lessons}`. Conteúdo como código em `content/{ja,ko}/*.ts`, validado por Zod; `npm run content:build` valida e gera `supabase/seed/content.sql` (upsert idempotente, gabarito separado). Server actions em `src/server/actions/learning.ts` avaliam no servidor (gabarito nunca vai ao cliente) e gravam `attempts`, `error_events`, `memory_states`, `review_logs`, `lesson_progress`.

**Tech Stack:** ts-fsrs 6 (FSRS-7), wanakana, es-hangul, Zod 4, Vitest, Playwright, tsx (scripts).

**Spec:** `docs/LEARNING_ENGINE.md`, `docs/PEDAGOGY.md`, `docs/JAPANESE_CURRICULUM.md`, `docs/KOREAN_CURRICULUM.md`, `docs/ARCHITECTURE.md`, `docs/TESTING_STRATEGY.md`.

## Global Constraints

- Gabarito (`answerKey`) só no servidor; o payload enviado ao cliente não contém respostas.
- Todo exercício avaliado tem feedback com o porquê (pt-BR).
- Itens novos de conteúdo com `reviewedBy: null` (não revisados por nativo).
- XP não entra no domínio. Pronúncia = "não medida".
- Nota FSRS automática: errou → again; dica ou 2ª tentativa ou "chutei" → hard; normal → good; rápido (< 50% do tempo esperado do tipo, valor inicial a calibrar no Alpha) + "tenho certeza" → easy.
- Retenção-alvo 0,90.

## Decisão registrada

Conteúdo em arquivos `.ts` (não `.json`, como dizia `ARCHITECTURE.md`): tipos checados pelo compilador, comentários e menos escape. Continua validado por Zod. `ARCHITECTURE.md` é atualizado.

## Review Focus

1. Resposta japonesa digitada em romaji, com espaço ou com pontuação final (`gakusei desu.`) → aceita como がくせいです (Task 2).
2. Resposta coreana com espaçamento diferente (`저는학생이에요`) → aceita com observação, não marcada errada (Task 2).
3. Item revisado de novo no mesmo dia após `again` → volta à fila e `due_at` fica no mesmo dia (Task 3).
4. Exercício cujo id não existe ou resposta malformada enviada à action → erro tratado, nada gravado (Task 5).
5. Conteúdo com resposta aceita que não passa no próprio `evaluate()` → `content:build` falha (Task 4).

---

### Task 1: Schemas do conteúdo
`src/modules/content/schema.ts`: `LocalizedText`, `LearningItem`, `Lesson` (blocos: `objective`, `character_intro`, `vocab_intro`, `dialogue`, `grammar`, `exercises`, `shadowing`, `summary`), `Unit`, `Course`, `ExerciseDefinition` (união discriminada por `type` com `payload` e `answerKey`). Teste: um curso mínimo válido passa; ids duplicados, referência a item inexistente e exercício sem feedback falham em `validateCourse(course): ValidationIssue[]`.

### Task 2: Correção de respostas e 12 exercícios
`src/modules/exercises/text-match.ts`: `normalizeAnswer(lang, s)`, `expandPattern("(わたしは)がくせいです")`, `matchTextAnswer(lang, input, key)` → `{ kind: 'accepted'|'unnatural'|'known_error'|'unknown', ... }`. `similarity(lang, a, b)` por mora (ja) ou jamo (ko). `src/modules/exercises/evaluate.ts`: `evaluateExercise(def, answer): Evaluation` para os 12 tipos; `publicPayload(def)` remove o gabarito. Testes por tipo, mais os casos do Review Focus 1 e 2.

### Task 3: FSRS, nota automática, domínio, plano diário
`src/modules/learning/{grading,memory,mastery,daily-plan}.ts`: `gradeAttempt(input): Grade`; `createMemory(now)`, `reviewMemory(card, grade, now)`, `retrievability(card, now)` (cartões serializáveis em JSON); `facetStatus`, `competenceScores(states, items, now)`; `planDay(input)`. Testes com relógio fixo.

### Task 4: Conteúdo da unidade 1 (JA e KO) e `content:build`
`content/ja/unit-01.ts`, `content/ko/unit-01.ts` (7 aulas + avaliação cada), `scripts/content-build.ts` (valida, roda cada resposta aceita no próprio `evaluate`, gera `supabase/seed/content.sql`). Teste de conteúdo no Vitest.

### Task 5: Seed e server actions
Aplicar o seed no Supabase. `src/server/actions/learning.ts`: `startLesson(lessonId)`, `submitAttempt(input)`, `completeLesson(lessonId)`; consultas em `src/server/db/learning-repo.ts`. Teste unitário da orquestração com repositório falso.

### Task 6: Página de aula
`/learn` (lista as unidades e aulas) e `/learn/[lessonId]` (player com os blocos e os 12 componentes de exercício, feedback e conclusão). E2E: sem login → login; componente de exercício funciona com teclado (teste de componente).
