# Kotono — instruções do projeto

Plataforma web para aprender japonês e coreano. A interface começa em português (pt-BR). O objetivo é um produto que ensine de verdade, não uma demonstração visual.

## Documentos de referência (ler antes de mudar a área correspondente)

- Produto: `docs/PRD.md`, `docs/PRODUCT_STRATEGY.md`, `docs/MARKET_RESEARCH.md`
- Ensino: `docs/PEDAGOGY.md`, `docs/JAPANESE_CURRICULUM.md`, `docs/KOREAN_CURRICULUM.md`
- Motor: `docs/LEARNING_ENGINE.md`
- Técnica: `docs/ARCHITECTURE.md`, `docs/TESTING_STRATEGY.md`, `docs/DEPLOY.md`
- Visual: `docs/DESIGN_SYSTEM.md` (intenção) e `docs/DESIGN_SYSTEM_RULES.md` (como está implementado; regras para implementar designs do Figma)
- Plano: `docs/ROADMAP.md`

## Estado atual

Fases 1 a 5 na branch `fase-1-fundacao` (também no GitHub privado `S4MU2005/kotono`, branch padrão): fundação; motores; conteúdo das unidades 1 e 2 de japonês e coreano, cada uma com a Missão; identidade "papel, tinta e carimbo"; onboarding, painel, revisões, vocabulário, escrita, trilha e aula; interface em português e inglês (`/pt`, `/en`) com idioma das explicações separado; trilhas por objetivo (viagem, cultura, estudos). Estratégia aprovada: `docs/STRATEGY_REVISION.md`. Fase 4 (fala e áudio) entregue: passo Speak, exercício "Qual forma usar?" e o pipeline de áudio pré-gerado. O dono adiou o Azure em 2026-12-15: até lá toca a voz do navegador (o Opera pode não ter voz japonesa ou coreana; lá os exercícios de escuta podem ser pulados). Quando houver conta: `npm run audio:generate` e `AUDIO_STRICT=1`. Fase 5 entregue em 2026-12-15: unidade 2, Missões, treino de erros recorrentes (`content/drills.ts`) e a tela "Você" (`/account`). Fase 6 (Alpha pessoal) em andamento desde 2026-12-22: início com exercício real, Hoje, Trilha, Caderno (`/learn/notes`), correção comparada, Vocabulário e Escrita com prática. Hospedagem: Netlify, ver `docs/DEPLOY.md`. Aulas novas usam `content/authoring.ts` (pt e en juntos); cenas por trilha ficam em `content/<idioma>/scenes.ts`, e o inglês da unidade 1 em `content/en/unit-01.ts`.

Supabase: o código lê `.env.local` (modelo em `.env.example`). As migrações estão aplicadas no projeto `kotono`. O conteúdo vive em `/content` (fonte da verdade, lido pelo servidor) e é copiado para o banco, necessário para gravar tentativas. Hoje o banco tem a cópia enxuta (só ids e tipos, gerada por `npm run content:lean` e aplicada pelo conector do Supabase em 2026-12-12). Ao mudar ids de conteúdo, reaplique a cópia (enxuta pelo conector, ou completa com `npm run db:seed`, que precisa de `SUPABASE_SECRET_KEY`). Os testes de RLS rodam localmente com PGlite, sem Docker.

Pré-visualizações sem login (só em desenvolvimento): `/design` (tokens), `/design/lesson/<id-da-aula>` (corrige no servidor sem salvar), `/design/onboarding`, `/design/landing`, `/design/today?view=today|path|notes`, `/design/study` e `/design/library?screen=writing|vocab&lang=ja|ko&progress=empty|start|half|full`.

## Stack

Next.js 16 (App Router) · React 19 · TypeScript strict · Tailwind CSS 4 · shadcn/ui · Supabase (Postgres, Auth, RLS) · Zod 4 · ts-fsrs 6 · wanakana · es-hangul · lucide-react · Vitest · Playwright · Netlify.

O Next.js 16 traz a documentação da versão em `node_modules/next/dist/docs/`: ler antes de escrever código de Next.js. Para as outras bibliotecas, consultar a documentação oficial da versão instalada.

## Regras de engenharia

- Inspecionar os arquivos existentes antes de modificar. Não mexer no que não tem relação com a tarefa.
- A lógica de aprendizagem fica em `src/modules/**` como TypeScript puro, sem React e sem banco, e sempre com testes.
- O gabarito dos exercícios nunca vai para o cliente; a avaliação roda no servidor.
- Validar com Zod toda entrada de server action e route handler.
- Chaves e a `service_role` só no servidor (`import 'server-only'`), nunca com o prefixo `NEXT_PUBLIC_`.
- RLS ligada em toda tabela de dados do aluno. Migrações versionadas em `supabase/migrations`, sem editar migrações já aplicadas.
- Toda tabela nova precisa, na própria migração: `enable row level security`, `revoke all ... from anon` e os grants e políticas explícitos (o Supabase concede privilégios padrão a `anon`). Acrescentar o caso em `tests/integration/db/rls.test.ts`.
- O conteúdo pedagógico vive em `/content` (JSON validado). Rodar o validador após qualquer alteração de conteúdo.
- Não criar botões sem comportamento na área do MVP. Recursos fora do MVP não aparecem como clicáveis.
- Não usar dados fictícios como se fossem funcionalidade. Não inventar resultados de testes ou de pesquisa.
- Rodar os testes depois de mudanças relevantes e relatar a saída real.
- Evitar dependências desnecessárias. Justificar cada dependência nova.
- Registrar decisões técnicas em `docs/` (ou em `docs/decisions/` quando crescer).
- Texto na língua-alvo sempre com `lang="ja"` ou `lang="ko"`.
- Nenhum texto de interface fixo no código: use `pt.ts` e `en.ts` (`src/modules/i18n/messages`; telas novas em `areas/*.ts`, com os dois idiomas juntos). Links internos com `LocalLink` e redirecionamentos com `localeRedirect`/`actionRedirect`.
- XP nunca entra no cálculo de domínio.

## Conteúdo e ensino

- Seguir `docs/PEDAGOGY.md`. Nunca transformar a aula em tradução pura.
- Todo exercício explica por que a resposta está certa ou errada e aceita alternativas válidas.
- Conteúdo novo é marcado como não revisado (`reviewed_by: null`) até a revisão de um falante nativo.
- Não apresentar método como garantia de fluência, nem JLPT ou TOPIK como sinônimo de fluência. Equivalências entre exames são aproximadas.
- A IA (fase futura) não inventa regras gramaticais nem dá nota de pronúncia sem evidência.

## Pedir aprovação antes de

Operações irreversíveis, contratar ou ativar serviços pagos, publicar em produção, fazer push e mudar o escopo do MVP.

## Comandos

- `npm run dev`: servidor local
- `npm run lint`, `npm run typecheck`: qualidade estática
- `npm test`: testes unitários e de integração (Vitest)
- `npm run test:e2e`: testes ponta a ponta (Playwright; faz o build e sobe `next start` na porta 3100). Os fluxos com login só rodam com `E2E_USER_EMAIL` e `E2E_USER_PASSWORD` no `.env.local` (conta de teste; a preparação apaga o progresso dela a cada execução)
- `npm run test:lessons`: percorre as aulas como um aluno, sem conta (`LESSONS`, `TRACK` e `EXPLAIN` filtram)
- `npm run build`: build de produção; o `postbuild` falha se houver segredo ou gabarito no bundle do cliente
- `npm run content:build`: valida o conteúdo (schema, integridade, autocheck do gabarito) e gera `supabase/seed/content.sql`
- `npm run db:seed`: carrega o conteúdo completo no Supabase (usa `SUPABASE_SECRET_KEY`)
- `npm run audio:generate`: gera os MP3 do conteúdo com o Azure (`-- --dry-run` só conta caracteres). Precisa de `AZURE_SPEECH_KEY` e `AZURE_SPEECH_REGION` no `.env.local`
- `npm run content:lean`: regera `supabase/seed/lean.sql` (cópia enxuta). O teste `lean-sync` falha quando o conteúdo muda e a cópia não foi regerada; depois de regerar, aplique o arquivo no Supabase

@AGENTS.md

## Prática de japonês e mandarim

A área /practice complementa as trilhas existentes. Leia docs/PRACTICE.md e docs/skills/README.md. As adaptações em .claude/skills/ usam as mesmas referências do Codex. Para decisões visuais, combine kotono-design, frontend-design e impeccable. Revise escritas asiáticas com unslop. Consulte o índice de ui-ux-pro-max com node scripts/design-search.mjs focus. Verifique acessibilidade e React com web-design-guidelines e vercel-react-best-practices. Inspecione as telas com conteúdo real nos tamanhos de uso.
