# Fase 3.5 — Fundação da revisão: plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Kotono em pt-BR e inglês (interface e explicações, com escolha separada), trilhas por objetivo no modelo de conteúdo e no perfil, e testes ponta a ponta com login.

**Spec:** `docs/STRATEGY_REVISION.md` §4.1, §10, §11 (aprovados em 2026-12-13).

## Decisões de arquitetura

- **Idioma na URL** (`app/[locale]/…`, `locale ∈ {pt, en}`), como recomenda o guia de i18n do Next 16 (`node_modules/next/dist/docs/app/guides/internationalization.md`). `next/root-params` dá o idioma a qualquer Server Component; `generateStaticParams` no layout raiz é obrigatório com Cache Components.
- Server Actions e Route Handlers não têm root params: usam o cookie `kotono-ui`, que o proxy mantém igual ao prefixo da URL.
- Proxy: endereço sem idioma → redireciona para `/{cookie ou Accept-Language}{caminho}` (pt para quem prefere português; en para os demais). `/auth/callback` fica fora do prefixo.
- Dicionários em TypeScript: `pt.ts` é a fonte (`as const`); `en.ts` tem o tipo `Messages` derivado de `pt`, então chave faltando quebra o build. Cliente recebe o dicionário por um provider no layout raiz.
- `instruction_locale` (pt-BR | en) no perfil, separado da interface. Conteúdo: `LocalizedText` ganha a chave `en`; fallback para pt-BR com aviso. `evaluateExercise` recebe o idioma das explicações.
- Trilhas: `track ∈ {travel, culture, study}` em `learning_profiles` (derivada do objetivo; padrão `culture`). Exercício pode ter variantes (`variantOf` + `track`); a aula escolhe a variante da trilha do aluno; validação exige os mesmos alvos.
- E2E com login: usuário de teste criado no Supabase com senha (credenciais de teste só no `.env.local`); rota `/auth/test-login` que só existe quando `E2E_TEST_LOGIN=1` e nunca em produção real.

## Tasks

1. Rotas sob `[locale]`, proxy com idioma, `LocalLink` e redirecionamentos localizados. E2E: `/` → `/pt` ou `/en` conforme o navegador; `/en/login` em inglês.
2. Dicionários pt/en e extração de todos os textos de interface. Teste: as chaves batem (compilador) e nenhum texto pt sobra nas telas em inglês (E2E em `/en`).
3. `instruction_locale` e `ui_locale` no perfil (migração), escolha no onboarding e em "Você"; conteúdo e correção no idioma das explicações com fallback; `content:build` informa a cobertura por idioma.
4. Trilhas: coluna, derivação do objetivo, variantes no schema, validação e seleção (testes com conteúdo de exemplo).
5. E2E com login: onboarding → aula → revisão → painel, em pt e en.
