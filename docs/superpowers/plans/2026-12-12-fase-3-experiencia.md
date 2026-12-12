# Fase 3 — Experiência do MVP: plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Transformar o motor da fase 2 numa experiência com personalidade e motivação: identidade "papel, tinta e carimbo" (aprovada no mockup híbrido B + C), aulas no ritmo "aprender fazendo", onboarding com plano diário, painel, revisões (Memory Lab), Vocabulary Lab, Writing Lab e layout de desktop.

**Spec:** `docs/PRD.md` (escopo do MVP), `docs/DESIGN_SYSTEM.md` (atualizado nesta fase), `docs/LEARNING_ENGINE.md` §5–7, mockup aprovado em `.superpowers/brainstorm/*/content/hibrido-v2.html`.

## Decisões aprovadas pelo dono do produto

- Identidade C (papel creme, tinta, carimbo vermelho) com a experiência da B (cabeçalho por idioma, botões grandes, progresso visível).
- Paleta: índigo `#243B64` (japonês), celadon `#8CB5A2` (coreano, só fundo/destaque; texto verde usa `#3F6E5E`), papel `#F7F3E9`, carimbo `#BA4939`, tinta `#19212E`.
- Carimbo redondo 正 no japonês; quadrado 맞아 no coreano (estilo 도장).
- Fim de aula com "passaporte" de carimbos da unidade; sequência de dias; sons discretos que podem ser desligados.
- Desktop: menu lateral, conteúdo no centro, progresso à direita.

## Global Constraints

- Contraste AA em todo texto (teste de contraste existente cobre os novos tokens).
- Nada de vidas, punição, confete ou mascote. XP não entra no domínio.
- Sons gerados no navegador (Web Audio), sem arquivos de terceiros; preferência salva no aparelho.
- `prefers-reduced-motion` desliga as animações de carimbo e assentamento.
- Toda tela nova em pt-BR, com `lang` correto no texto japonês/coreano.

## Review Focus

1. Aluno sem perfil (pulou o onboarding) abre `/dashboard` ou `/learn` → vai para `/onboarding`, nunca vê tela quebrada.
2. Revisão sem itens vencidos → estado vazio que diz quando vence a próxima, não uma sessão vazia.
3. Muitas revisões acumuladas (mais que o dobro do tempo diário) → painel mostra só revisões e explica.
4. Sequência de dias calculada no fuso do aluno (não em UTC): estudar às 23h em São Paulo conta para o mesmo dia.
5. Sem voz no navegador (Opera) → aviso com a solução (usar Edge/Chrome), exercícios de escuta puláveis.

## Tasks

1. **Identidade:** tokens novos (claro/escuro), textura de papel, tema por idioma (`data-lang-theme`), componente `Stamp`, `useSound` (Web Audio: carimbo e erro neutro, mudo opcional). Atualizar `DESIGN_SYSTEM.md` e o teste de contraste.
2. **Aula redesenhada:** cabeçalho por idioma com progresso, cartão com carimbo no acerto, painel de feedback flutuante, contador de sequência, tela de fim de aula (kana/itens aprendidos, acertos, maior sequência, tempo, passaporte, revisões de amanhã).
3. **Ritmo:** reorganizar os blocos das 16 aulas: apresentar 2–5 itens e praticar logo em seguida; gramática curta com exemplo antes da regra. Conteúdo validado pelo `content:build`.
4. **Onboarding e plano:** `/onboarding` (idioma, objetivo, motivação, minutos por dia, nível, nivelamento opcional de escrita), grava `learning_profiles` + `enrollments` + fuso; `planDay` alimenta o painel. Migração: `profiles.timezone`.
5. **Painel e Memory Lab:** `/dashboard` com plano de hoje, sequência, revisões pendentes, competências, passaporte e próxima aula; `/review` monta a sessão com exercícios do conteúdo cujos alvos venceram (interleaved), estado vazio com a próxima revisão.
6. **Vocabulary e Writing Lab:** `/vocab` (itens vistos, status, próxima revisão, áudio); `/writing` (tabelas de kana e Hangul com som e romanização; ordem dos traços fica para quando houver dados licenciados).
7. **Desktop e voz:** layout com menu lateral e painel de progresso; aviso de voz com instrução; Lighthouse e axe; E2E dos fluxos novos.
