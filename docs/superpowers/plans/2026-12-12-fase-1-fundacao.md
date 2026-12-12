# Fase 1 — Fundação técnica: plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Projeto Next.js com testes, design tokens, schema do banco com RLS testada e autenticação por e-mail, pronto para receber os motores da fase 2.

**Architecture:** App Router do Next.js 16 em `src/`, lógica pura em `src/modules`, código de servidor em `src/server` com `server-only`. Supabase para auth e Postgres; as migrações SQL são testadas localmente com PGlite (Postgres em WASM), porque não há Docker na máquina para rodar o Supabase local.

**Tech Stack:** Next.js 16.5, React 19, TypeScript strict, Tailwind 4, shadcn/ui, @supabase/ssr, @supabase/supabase-js, Zod 4, Vitest 5, Playwright, @electric-sql/pglite (só em testes).

**Spec:** `docs/ARCHITECTURE.md`, `docs/DESIGN_SYSTEM.md`, `docs/PRD.md`, `docs/ROADMAP.md` (fase 1), `CLAUDE.md`.

## Global Constraints

- TypeScript `strict: true`; sem `any` explícito em `src/modules`.
- Nenhuma variável secreta com prefixo `NEXT_PUBLIC_`; `SUPABASE_SERVICE_ROLE_KEY` só em arquivos com `import 'server-only'`.
- Toda tabela de dados do aluno tem RLS ligada e políticas com `user_id = (select auth.uid())`.
- `exercise_answer_keys` sem nenhuma política para `anon` ou `authenticated`.
- Todo texto na língua-alvo com `lang="ja"` ou `lang="ko"`.
- Contraste de texto ≥ 4,5:1 nos dois temas (tokens de `docs/DESIGN_SYSTEM.md`).
- Interface em pt-BR; botões dizem a ação; nenhum botão sem comportamento.
- Antes de escrever código de Next.js, ler `node_modules/next/dist/docs/` (o Next 16 pode ter renomeado APIs, por exemplo `middleware` → `proxy`).

## Review Focus

1. Variáveis de ambiente do Supabase ausentes → o app sobe, e as páginas de auth mostram "Supabase não configurado" em vez de quebrar (teste em Task 4).
2. Usuário não autenticado acessando `/dashboard` → redireciona para `/login` (E2E em Task 5).
3. Link mágico expirado ou inválido no callback → volta para `/login?error=link` com mensagem clara (teste em Task 5).
4. Usuário A tentando ler `memory_states` do usuário B → zero linhas (teste em Task 3).
5. Tema escuro com preferência do sistema e sem JavaScript → sem flash de tema errado e contraste mantido (teste de contraste em Task 2; script inline de tema).

---

### Task 1: Projeto base, git e ferramentas de teste

**Files:**
- Create: projeto Next.js na raiz (`package.json`, `src/app/*`, `tsconfig.json`, `eslint.config.mjs`), `.gitignore`, `vitest.config.ts`, `playwright.config.ts`, `tests/unit/smoke.test.ts`, `tests/e2e/home.spec.ts`
- Modify: `CLAUDE.md` (seção Comandos)

- [ ] Gerar com `create-next-app@16.5.1` (TypeScript, Tailwind, ESLint, App Router, `src/`, alias `@/*`) numa pasta temporária e mover para a raiz, preservando `docs/` e `CLAUDE.md` (mesclar o CLAUDE.md/AGENTS.md gerado, se houver).
- [ ] `git init`, primeiro commit só com o scaffold e os docs.
- [ ] Vitest (`environment: node`, inclui `tests/unit/**` e `tests/integration/**`), script `test`; Playwright com `webServer` em `npm run dev`, script `test:e2e`.
- [ ] Teste `home.spec.ts`: a home responde 200 e tem `<html lang="pt-BR">`.
- [ ] Rodar `npm run lint`, `npm test`, `npm run build`, `npm run test:e2e` → tudo verde. Commit.

### Task 2: Design tokens, fontes e tema

**Files:**
- Create: `src/modules/design/tokens.ts`, `src/modules/design/contrast.ts`, `tests/unit/design/contrast.test.ts`, `src/components/theme/theme-script.tsx`, `src/components/theme/theme-toggle.tsx`, `src/app/design/page.tsx`
- Modify: `src/app/globals.css`, `src/app/layout.tsx`

**Interfaces:**
- Produces: `tokens: Record<'light'|'dark', Record<ColorToken, string>>`; `contrastRatio(fg: string, bg: string): number` (WCAG 2.x); classes Tailwind `bg-paper`, `bg-sheet`, `text-ink`, `text-ink-muted`, `text-ai`, `border-grid`, `text-matcha`, `text-shu`, `text-yamabuki`; fontes `font-sans` (Atkinson Hyperlegible Next), `font-ja` (Klee One), `font-ko` (Gowun Dodum), `font-ja-ui`/`font-ko-ui` (Noto Sans JP/KR).

- [ ] Teste: `contrastRatio('#000000', '#FFFFFF')` ≈ 21; para cada tema, `ink`, `ink-muted`, `ai`, `matcha`, `shu`, `yamabuki` sobre `paper` e `sheet` ≥ 4,5.
- [ ] Rodar → falha. Implementar; se algum token falhar, ajustar o hex no tokens **e** no `DESIGN_SYSTEM.md`.
- [ ] CSS: variáveis por tema (`[data-theme=dark]` e `prefers-color-scheme`), `@theme` do Tailwind 4 apontando para elas; `next/font/google` para as 5 fontes.
- [ ] `ThemeScript` inline no `<head>` aplica o tema salvo antes da pintura; `ThemeToggle` (claro, escuro, sistema) salva em `localStorage`.
- [ ] Página `/design`: paleta, escala tipográfica, um `CharacterStage` estático com さ (`lang="ja"`) e 한 (`lang="ko"`), botões primário/secundário com foco visível.
- [ ] Testes + build verdes. Commit.

### Task 3: Migrações do banco e RLS testada

**Files:**
- Create: `supabase/migrations/20261212000001_content.sql`, `supabase/migrations/20261212000002_learner.sql`, `supabase/migrations/20261212000003_rls.sql`, `tests/integration/db/harness.ts`, `tests/integration/db/rls.test.ts`

**Interfaces:**
- Produces: tabelas e colunas exatamente como em `docs/ARCHITECTURE.md` §4; `harness.ts` exporta `createTestDb(): Promise<TestDb>` com `asUser(id: string, sql: string, params?: unknown[])` e `asAnon(sql)`, que aplica um stub do schema `auth` (`auth.users`, `auth.uid()` lendo `request.jwt.claim.sub`, roles `anon`/`authenticated`) e todas as migrações em ordem.

- [ ] Testes (com dois usuários A e B inseridos em `auth.users`):
  - A insere e lê o próprio `learning_profiles`; B lê zero linhas de A.
  - B não consegue `update`/`delete` em `memory_states` de A (0 linhas afetadas).
  - A não consegue inserir linha com `user_id` de B (erro de política).
  - `authenticated` lê `lessons`; não lê `exercise_answer_keys` (erro de permissão ou 0 linhas).
  - `anon` não lê `lessons` nem dados de aluno.
  - Apagar A de `auth.users` remove todas as linhas de A (cascata).
- [ ] Rodar → falha. Escrever as migrações (PKs, FKs `on delete cascade` para `auth.users`, índices de `ARCHITECTURE.md` §4, `grant` mínimo).
- [ ] Testes verdes. Commit.

### Task 4: Ambiente e clientes Supabase

**Files:**
- Create: `src/server/env.ts`, `src/lib/supabase/public-env.ts`, `src/lib/supabase/browser.ts`, `src/server/db/supabase-server.ts`, `src/server/db/supabase-admin.ts`, `.env.example`, `tests/unit/env.test.ts`

**Interfaces:**
- Produces: `getPublicSupabaseEnv(): { url: string; anonKey: string } | null`; `getServerEnv(): { supabaseUrl: string; anonKey: string; serviceRoleKey: string } | null` (Zod; `null` quando ausente); `createSupabaseServerClient(): Promise<SupabaseClient>` (cookies do Next); `createSupabaseAdminClient(): SupabaseClient` (service role, `server-only`); `createSupabaseBrowserClient()`.

- [ ] Teste: env válido → objeto; ausente → `null`; URL inválida → `null`.
- [ ] Implementar conforme a documentação atual de `@supabase/ssr` para Next.js. Verde. Commit.

### Task 5: Autenticação, sessão e apagar conta

**Files:**
- Create: `src/app/(auth)/login/page.tsx`, `src/app/(auth)/login/actions.ts`, `src/app/auth/callback/route.ts`, `src/app/(app)/layout.tsx`, `src/app/(app)/dashboard/page.tsx`, `src/app/(app)/account/page.tsx`, `src/server/actions/account.ts`, arquivo de sessão do Next 16 (`src/proxy.ts` ou `src/middleware.ts`, conforme a documentação instalada), `tests/unit/auth/login-schema.test.ts`, `tests/e2e/auth.spec.ts`

**Interfaces:**
- Consumes: clientes da Task 4.
- Produces: `sendMagicLink(formData): Promise<{ ok: true } | { ok: false; error: string }>`; `signOut(): Promise<void>`; `deleteAccount(): Promise<{ ok: boolean }>` (apaga com `auth.admin.deleteUser`, a cascata do banco remove o resto); `loginSchema` (Zod, e-mail).

- [ ] Testes unitários: `loginSchema` rejeita e-mail inválido e vazio; aceita válido normalizando espaços e maiúsculas.
- [ ] E2E: sem sessão, `/dashboard` → `/login`; `/login` mostra o campo de e-mail; sem env do Supabase, `/login` mostra "Supabase não configurado"; `/auth/callback?code=invalido` → `/login?error=link`.
- [ ] Implementar: login por link mágico (sem senha no MVP), callback troca o código pela sessão, layout `(app)` exige sessão, dashboard provisório mostra só "Sua trilha chega na próxima fase" e o botão Sair, página Conta com "Apagar minha conta" + confirmação digitando "apagar".
- [ ] Verde. Commit.

### Task 6: Checagem de segredos no build e fechamento

**Files:**
- Create: `scripts/check-client-secrets.mjs`, `THIRD_PARTY.md`
- Modify: `package.json` (`postbuild`), `CLAUDE.md` (Comandos e Estado atual)

- [ ] O script procura em `.next/static/**` por `service_role`, o valor de `SUPABASE_SERVICE_ROLE_KEY` (se definido) e `sk-`; encontra → exit 1.
- [ ] `THIRD_PARTY.md` com licenças das fontes (OFL) e bibliotecas usadas.
- [ ] `npm run lint && npm test && npm run build && npm run test:e2e` verdes. Commit.
