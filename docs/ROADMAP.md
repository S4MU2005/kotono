# Roadmap — Kotono

As durações são estimativas de trabalho com Claude Code em sessões regulares. Cada marco termina com uma demonstração e a sua aprovação.

## Fase 0 — Planejamento (agora)

Os documentos de `docs/` e o `CLAUDE.md`. **Gate:** sua aprovação do planejamento.

## Fase 1 — Fundação técnica (cerca de 1 semana)

- `git init`, criação do projeto Next.js 16 + TypeScript strict + Tailwind 4 + shadcn/ui, ESLint e Prettier.
- Vitest e Playwright configurados com um teste rodando.
- Tokens do design system (cores, fontes e escala), modo claro e escuro, página de componentes base.
- Projeto Supabase gratuito criado **por você** (o login fica com você). Depois disso: migrações iniciais, RLS e o teste automatizado de RLS.
- Auth por e-mail; páginas de login e logout; apagar a conta.

**Gate:** login funcionando localmente; teste de RLS verde.

## Fase 2 — Conteúdo e motores (cerca de 2 semanas)

- Schemas Zod do conteúdo, validador via linha de comando e seed idempotente.
- Os 12 tipos de exercício: `evaluate()` com testes unitários e componentes de UI.
- Motor de aulas (blocos, retomada e conclusão).
- FSRS (`ts-fsrs`), facetas, nota automática, domínio e competências, com testes de relógio simulado.
- Conteúdo da unidade 1 de japonês e de coreano em dados.

**Gate:** as duas unidades rodam de ponta a ponta numa página de teste.

## Fase 3 — Experiência do MVP (cerca de 2 semanas)

- Onboarding + plano diário + nivelamento opcional.
- Dashboard, Learning Path, Memory Lab (fila de revisão), Vocabulary Lab básico, Writing Lab básico (tabelas e ordem dos traços).
- Áudio com a Web Speech API.
- Responsividade, acessibilidade e Lighthouse.

**Gate:** os critérios de aceitação do MVP ([PRD.md](PRD.md), seção 6) cumpridos.

## Fase 4 — Alpha pessoal (2 a 4 semanas de uso)

- Você estuda japonês pelo Kotono todos os dias.
- Telemetria pedagógica ligada; diário de bugs e atritos.
- Calibrar os tempos esperados da nota automática e corrigir o conteúdo.

**Gate:** você completou a unidade 1, e os dados mostram as revisões funcionando (retenção perto da meta).

## Fase 5 — Conteúdo e revisão nativa (contínuo)

- Revisão nativa das unidades 1.
- Unidades 2 a 4 dos dois idiomas, Grammar Lab ampliado e katakana completo.
- Áudio de qualidade (TTS em nuvem pré-gerado ou gravação), **com aprovação de custo**.

## Fase 6 — Professor de IA (fase 8 do plano original)

- `LLMProvider` no servidor e um modo por vez: correção de texto → professor de gramática → roleplay → conversa livre.
- Conjunto de testes de qualidade e cota de custo por usuário.
- Voz (STT) e pronúncia só com evidência medida.

## Fase 7 — Beta fechado (de 5 a 20 alunos)

- Política de privacidade, termos e idade mínima.
- Supabase Pro, SMTP próprio e, se os créditos não bastarem, plano pago da Netlify (**com aprovação**). Rate limit e monitoramento de erros.
- Entrevistas com os alunos e métricas da [PRODUCT_STRATEGY.md](PRODUCT_STRATEGY.md).

## Fase 8 — Lançamento comercial

- Pagamentos (Stripe), SEO, analytics de produto e marketing.
- Interface em inglês; depois, coreano como interface para aprender japonês (modo comparativo).
- Trilhas de JLPT e TOPIK.

## Riscos principais

| Risco | Impacto | Mitigação |
| --- | --- | --- |
| Conteúdo com erro (não há revisor nativo hoje) | Alto: ensina errado | Marcar como "não revisado", revisão nativa antes do Beta, métricas de erro por exercício |
| Escopo de dois idiomas dobra o trabalho | Alto | Motores compartilhados; o conteúdo cresce no idioma que você usa no Alpha; o outro acompanha uma unidade atrás |
| Voz do navegador ruim ou ausente | Médio | Aviso na interface; adaptador pronto para áudio pré-gerado |
| Custo da IA por aluno | Alto no lançamento | Cota desde o início, medição no Alpha, IA só no premium |
| Créditos grátis da Netlify acabam no mês e os sites param | Médio | Juntar mudanças antes de publicar, acompanhar o consumo e migrar de plano antes do Beta público |
| Licença CC BY-SA do KanjiVG | Baixo | Atribuição e dados derivados sob a mesma licença, registrados em `THIRD_PARTY.md` |
| Projeto Supabase gratuito pausa por inatividade | Baixo | Aceitável no desenvolvimento; usar o Pro no Beta |
| Privacidade de menores | Médio | Definir a idade mínima antes do Beta |

## Revisão de fases (proposta de 2026-12-13, pendente de aprovação)

Fases 1 a 3 concluídas (fundação, motores e conteúdo da unidade 1, experiência). A revisão estratégica propõe a sequência: 3.5 fundação da revisão (trilhas no modelo de conteúdo, E2E com login) → 4 fala e áudio → 5 conteúdo e missões (unidade 2, trilhas) → 6 Alpha pessoal → 7 tutor de IA e cenas → 8 Modo Exame e Beta → 9 lançamento. Detalhes, gates e riscos: `docs/STRATEGY_REVISION.md`, seção 10.

Adendo (2026-12-13, aprovado): o MVP passa a ter **inglês + português** em interface e explicações, com `ui_locale` e `instruction_locale` separados. A fase 3.5 inclui a internacionalização; a fase 5 escreve a unidade 2 em pt-BR e en e traduz a unidade 1. Ver `docs/STRATEGY_REVISION.md` §11.

## Fase 5 concluída (2026-12-15)

Entregue: Missões nas duas unidades dos dois idiomas; unidade 2 de japonês (カフェで) e de coreano (이거 뭐예요?); treino de erros recorrentes; tela "Você" com exportação dos dados; unidade 1 em inglês e com cenas por trilha. Plano e critérios: `docs/superpowers/plans/2026-12-15-fase-5-unidade-2-e-missoes.md`.

Pendente antes do Beta: revisão por falantes nativos (todo o conteúdo segue `reviewed_by: null`), áudio pré-gerado (adiado pelo dono) e teste com microfone real.

Próxima: fase 6, Alpha pessoal.

## Fase 6 em andamento: Alpha pessoal (2026-12-22)

Entregue antes de começar o Alpha, para o site ajudar a estudar e não só mostrar status:

- **Início:** exercício real corrigido sem conta (`src/server/actions/demo.ts`, lista fechada de exercícios) e trechos reais das aulas.
- **Hoje:** próxima ação com o que ela ensina, previsão de revisões de 7 dias, "Você já consegue" e retenção medida (só revisões com 20 h ou mais de intervalo; escondida abaixo de 10).
- **Trilha e Caderno:** um idioma por vez, carimbos, e consulta de gramática, diálogos e palavras das aulas abertas (`/learn/notes`).
- **Aula e revisão:** correção ao lado da resposta, comparação com a resposta aceita mais próxima, diálogo para ouvir primeiro e "Refazer os que errei" (sem contar duas vezes na memória).
- **Vocabulário e Escrita:** frases das aulas em cada palavra, tabela gojuon, montador de sílabas do Hangul e quadro de traçado, sem nota.
- **Conteúdo:** respostas válidas antes recusadas agora são aceitas, com observação quando fogem da forma treinada.

Publicação: `docs/DEPLOY.md`. Continuam pendentes a revisão por nativos, o áudio pré-gerado, a ordem dos traços (KanjiVG) e um SMTP próprio para convidar outras pessoas.
