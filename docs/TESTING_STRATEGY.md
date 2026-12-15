# Estratégia de testes — Kotono

## 1. Princípio

O que ensina precisa estar certo. A maior parte do risco está na lógica de aprendizagem (avaliação, FSRS e domínio) e no conteúdo, então é ali que fica a maior parte dos testes.

## 2. Camadas

| Camada | Ferramenta | O que cobre | Meta |
| --- | --- | --- | --- |
| Unitário | Vitest | `src/modules/**`: `evaluate()` de cada tipo de exercício, normalização de respostas, romaji → kana, decomposição de Hangul, nota automática, FSRS com relógio fixo, domínio, competências, plano diário | Cobertura de 80% ou mais em `src/modules/learning` e `src/modules/exercises` |
| Conteúdo | Vitest + validador | Todo JSON de `/content` passa no schema Zod; IDs únicos; referências existem; toda resposta aceita passa no próprio `evaluate()`; todo exercício tem feedback; leituras e furigana preenchidos | 100% do conteúdo, rodando no CI |
| Componentes | Vitest + Testing Library | Cada componente de exercício: teclado, toque, estados, `aria-live` | Os 12 tipos |
| Integração | Vitest + Supabase local (CLI) | Migrações aplicam do zero; RLS: o usuário A não lê nem escreve nada do usuário B; `answer_key` inacessível com a chave anon; a cascata ao apagar a conta | Toda tabela de aluno |
| E2E | Playwright (Chromium e WebKit mobile) | Cadastro → onboarding → aula 1.1 → revisão no "dia seguinte" (relógio simulado) → dashboard; o mesmo para o coreano; retomar a aula; apagar a conta | Fluxo principal dos dois idiomas |
| Acessibilidade | `@axe-core/playwright` | Sem violações sérias ou críticas nas telas do MVP | 0 violações |
| Desempenho | Lighthouse CI | Home e aula no perfil mobile | Desempenho 85 ou mais, acessibilidade 95 ou mais |
| Segurança | Script no build | Nenhum segredo nem `service_role` no bundle do cliente; `server-only` respeitado | Bloqueia o build |

## 3. Testes de FSRS (exemplos obrigatórios)

- Um item novo, revisado com `Good`, vence no futuro e `due_at` cresce a cada `Good` seguido.
- `Again` reduz a estabilidade e coloca o item de novo na fila no mesmo dia.
- A nota automática mapeia corretamente acerto, dica, tempo e confiança (tabela em [LEARNING_ENGINE.md](LEARNING_ENGINE.md)).
- A retrievability cai com o tempo sem revisão.
- O domínio nunca usa o XP.

## 4. Casos de correção de resposta (exemplos)

- Japonês: `gakusei` digitado → がくせい aceito; `わたしはがくせいです。` = `がくせいです` quando o tópico é opcional; ち no lugar de さ gera a tag `kana.sa_chi`.
- Coreano: `저는 학생이에요` aceito; `저는 학생예요` gera a tag `copula.ieyo_yeyo` com a explicação do 받침; espaçamento diferente tolerado e mostrado como observação.

## 5. Quando rodar

- Em cada alteração relevante: os unitários e o conteúdo (rápidos).
- Antes de cada entrega ou commit pedido: tudo, incluindo E2E e integração.
- CI (GitHub Actions, quando o repositório existir): tudo em cada pull request.

## 6. Regras

- Nunca relatar teste como passando sem tê-lo rodado; a saída real vai no relatório.
- Bug encontrado → primeiro um teste que falha, depois a correção.
- Nada de dados falsos na interface fingindo funcionalidade; os dados de teste ficam só em fixtures de teste.

## 7. Testes acrescentados na fase 5

- `npm run test:lessons`: percorre cada aula num celular simulado, respondendo como aluno. Filtros: `LESSONS=ko.l1.u2`, `TRACK=travel|culture|study`, `EXPLAIN=en`. Não usa conta nem banco.
- `tests/e2e/learner-flow.spec.ts`: onboarding, aula, Missão (pendente e aprovada), treino de erros, tela "Você" e exportação, em japonês/português e em coreano/inglês no celular; acessibilidade (axe) e rolagem lateral em 10 telas com login.
- `tests/unit/content/quality.test.ts`: inglês em 100% dos textos, variantes de trilha em 40% dos exercícios com situação, nenhum item cobrado antes de ser apresentado.
