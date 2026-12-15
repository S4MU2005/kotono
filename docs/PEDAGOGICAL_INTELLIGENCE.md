# Inteligência pedagógica e linguística — proposta

**Estado: proposta de 2026-12-15, aguardando aprovação.** Nenhum código de produção, migração ou serviço pago foi alterado. O que já existe é a skill de trabalho em `.claude/skills/kotono-linguistic-pedagogy/`, usada por quem escreve o Kotono, e não pelo aluno.

## 1. Conclusão

1. **O Kotono já tem a maior parte do motor.** FSRS por habilidade, tags de erro, trilhas e correção com alternativas existem. Faltam precisão e evidência, não outro sistema.
2. **Antes de somar IA, há um defeito a corrigir:** o app chama de "conhecido" o que o aluno acertou duas vezes em três minutos (seção 2).
3. **Os sete papéis devem ser modos de um mesmo fluxo**, não sete agentes. É mais barato e mais fácil de testar.
4. **O tutor e o RAG continuam na fase 7**, como aprovado. O RAG começa por busca exata; vetores só entram se um teste mostrar que fazem falta.
5. **O maior custo é a revisão por falantes nativos, não a IA.** Nenhum conteúdo foi revisado até hoje.

## 2. O que encontrei no produto atual

Medido no código e no conteúdo em 2026-12-15, no commit `27151e8`. "Alvo" é um item e uma habilidade treinados numa aula, sem contar variantes de trilha.

| Achado | Evidência | Proposta |
| --- | --- | --- |
| **"Conhecido" sem espaçamento** | `facetStatus` (`src/modules/learning/mastery.ts`) só conta repetições. Dois acertos com 3 minutos de diferença viram `known`. Contraria PEDAGOGY §3, LEARNING_ENGINE §5 e o critério Domínio da STRATEGY §7 | Contar só acerto em outro dia de estudo. Um teste que falha primeiro, depois a correção |
| Alcance na unidade 1 | 14 de 85 alvos do japonês e 10 de 74 do coreano são treinados duas vezes ou mais na mesma aula | Resolvido pela correção acima |
| **Resposta certa marcada como errada** | `にほんじんではないです` é recusado em exercício de conjugação (`ja.l1.u1.a.e6`) | Aceitar `ではないです` nos exercícios de negativa |
| Respostas válidas fora do gabarito | Outras 7 respostas testadas não são reconhecidas. Nelas o app não diz "errado": pede que o aluno se compare ao modelo | Completar os gabaritos e conferir com nativo |
| Acento japonês vazio | `pitch` preenchido em 0 itens | Preencher com fonte ou não prometer o recurso |
| Conteúdo sem revisão | 0 itens revisados | Contratar a revisão antes do Beta |
| Registro mistura dois eixos | O campo `register` junta nível de fala e honorífico | Separar quando entrar 높임말 e keigo, não agora |

## 3. Pesquisa: o que muda no ensino

As 44 fontes estão em `references/sources.json`, com o que foi conferido, limites e licença. Os 29 DOIs foram conferidos no Crossref. **Dos artigos, li os resumos, não os textos completos**; alguns só têm os metadados conferidos, e isso está marcado.

- Recuperar da memória e espaçar têm o apoio mais forte. O motor já faz isso; a correção da seção 2 faz valer.
- Misturar exercícios ajuda em categorias parecidas, como partículas, mas não em listas de palavras. Misturar contrastes, não tudo.
- Feedback que explica e pede nova tentativa é preferível a só mostrar a resposta.
- Modelos de linguagem falham em keigo complexo e têm vieses como juízes. Por isso não aprovam conteúdo.
- As dificuldades por língua nativa (português, inglês, coreano, japonês) são hipóteses de ensino, marcadas como tal, para confirmar com dados dos alunos.

Detalhes: `references/evidence.md`, `japanese.md`, `korean.md`, `l1-transfer.md`.

## 4. Arquitetura

```
/content (Git, validado)          /content/knowledge (novo, fase 7)
  aulas · itens · tags              registros com fonte, versão e revisor
        │                                     │
        ▼                                     ▼
 Motor determinístico ──erros, nível──▶ Servidor do tutor (fase 7)
 FSRS · correção · plano              1. escolhe o papel por código
        ▲                             2. busca: id → texto → (vetor)
        │                             3. modelo responde em schema fixo
   resposta do aluno                  4. confere citação e trecho
                                      5. falhou: explicação curada
```

O que tem gabarito continua no motor, sem IA. O modelo só entra em texto livre, dúvidas e conversa.

### Papéis

| Papel | Na escrita de conteúdo (hoje) | No tutor (fase 7) |
| --- | --- | --- |
| Pedagogical Director | Objetivo e escopo | Código: plano e limites |
| Korean / Japanese Specialist | Forma, registro, alternativas | Instruções por idioma |
| Curriculum Designer | Aula em dados | Não atua: aula não é gerada na hora |
| Conversation Coach | Cena e reparo | Modo roleplay |
| Assessment Specialist | Gabarito e tags | Formato da correção |
| Linguistic Quality Reviewer | Veta, nunca aprova | Segunda chamada só em confiança baixa |

Separar em agentes só se a avaliação mostrar ganho que pague o custo e a demora.

### RAG

- Cada registro é **um ponto escrito por nós**, com fonte, nível, versão e revisor. Não indexamos PDFs.
- Versão publicada não muda; a resposta guarda qual versão usou.
- Busca por id, depois por texto (PGroonga), depois por significado (pgvector), esta só se as duas primeiras não acharem o registro certo em 90% das perguntas de teste.
- Tabelas fechadas para `anon` e `authenticated`; só o servidor lê. Esboço do SQL em `references/rag.md`, **não aplicado**.

**O que pode entrar** (leitura minha das licenças, não parecer jurídico):

| Fonte | Uso |
| --- | --- |
| 한국어 표준 교육과정 (KOGL tipo 1) | Pode ser ingerida, com atribuição |
| krdict, JMdict (CC BY-SA) | Só consulta separada, com atribuição |
| いろどり | Não: proíbe uso comercial |
| Questões de JLPT e TOPIK | Não: escrever originais |
| みんなのCan-do, Sejong, corpora de aprendizes | Não, até esclarecer os termos |

## 5. Conflitos com decisões aprovadas

| O pedido diz | Já foi aprovado | Como ficou |
| --- | --- | --- |
| "Gerar aulas progressivas" | Aulas escritas e validadas, nunca geradas na hora | A skill ajuda a **escrever antes**; o aluno só vê conteúdo validado |
| Avaliar conversação | Pronúncia sem nota | Mede interação; pronúncia segue "não medida" |
| RAG com pgvector | Tutor na fase 7, sem API paga no MVP | Projetado agora, construído na fase 7 |
| Falantes de coreano e japonês | Interface e explicações em pt-BR e en | As referências cobrem as quatro línguas; a interface não muda |

## 6. Custos estimados

Preços públicos consultados em 2026-12-15, em dólares. O uso por aluno é **suposição minha**; o Alpha vai medir.

Suposições: correção = 3 mil tokens em cache + 1 mil de entrada + 1 mil de saída. Conversa = 10 turnos, cada um com 5 mil lidos do cache, 500 gravados e 500 de saída. Aluno ativo = 20 correções e 8 conversas por mês.

| Modelo | Correção | Conversa | Aluno ativo/mês | 100 alunos/mês |
| --- | --- | --- | --- | --- |
| Claude Opus 5.5 | 0,025 | 0,135 | 1,57 | 157 |
| Claude Sonnet 5.5 | 0,012 | 0,068 | 0,79 | 79 |
| Claude Haiku 5.5 | 0,0006 | 0,004 | 0,04 | 4 |

O raciocínio do modelo é cobrado como saída: se a saída dobrar, o custo quase dobra. Escolher o modelo pela avaliação, começando pelo Opus e descendo só onde a qualidade se mantiver.

| Outro item | Custo |
| --- | --- |
| Skill e avaliações do motor | Zero |
| Embeddings (voyage-4) | 0,06 por milhão de tokens, com 200 milhões grátis: perto de zero |
| pgvector | Incluído no Supabase; plano Pro a partir de 25/mês, já previsto para o Beta |
| **Revisão nativa** | **A orçar.** Pedir preço de um lote pequeno, com as duas unidades 1 |

## 7. Riscos

| Risco | Impacto | Mitigação |
| --- | --- | --- |
| IA ensina regra falsa | Alto | Resposta presa a registros revisados; sem registro, diz que não sabe |
| Resposta certa recusada | Alto | Casos de avaliação e botão "minha resposta também está certa" (a propor na fase 5 ou 6) |
| Confundir aprovação de IA com revisão | Alto | `reviewedBy` só de pessoa; IA só prioriza |
| Licença mal interpretada | Alto | Registro por fonte; na dúvida, fica fora; consulta jurídica antes do lançamento |
| Aluno manipula o tutor pelo texto | Médio | Texto do aluno é dado; saída em schema conferida no servidor |
| Custo de IA cresce | Médio | Cota por plano, cache, medição desde a primeira chamada |
| Regras de adaptação erradas | Médio | São hipóteses; calibrar no Alpha |
| Dados pessoais enviados ao modelo | Médio | Sem nome nem e-mail; aviso ao aluno; guardar o mínimo |

## 8. Critérios de aceitação

**Motor (fase 5)**
- Dois acertos no mesmo dia nunca viram "conhecido"; um acerto em outro dia vira. Testado com relógio simulado.
- `にほんじんではないです` é aceito.
- Cada ponto gramatical da unidade 2 tem pelo menos um exercício em cena inédita.

**Conteúdo (antes do Beta)**
- 100% revisado por nativo, sem problema bloqueante, com média de 2,5 de 3 ou mais por dimensão e idioma.

**Tutor (fase 7, antes de abrir a alunos)**
- Casos conferidos por nativos: pelo menos 50 por idioma, parte deles fora dos prompts.
- Zero regra, fonte ou nota de pronúncia inventada nos casos.
- No máximo 2% de frases corretas "corrigidas".
- 100% das regras gramaticais citam um registro publicado, conferido pelo servidor.
- Custo real por aluno medido e dentro da cota.
- IA só ajuda a priorizar a revisão se concordar com pessoas (kappa ≥ 0,7 em cada dimensão).

Os números de 2%, 2,5 e 0,7 são propostas minhas, para você ajustar.

## 9. Roteiro

| Quando | Entrega | Depende de |
| --- | --- | --- |
| Agora | Aprovar esta proposta | Você |
| Fase 5 | Corrigir "conhecido" e os gabaritos; usar a skill na unidade 2 | Coordenar com a fase 5, já em andamento |
| Fase 5 | Lote piloto de revisão nativa | Orçamento |
| Fase 6, Alpha | Medir erros, retenção e respostas recusadas; calibrar adaptação | Uso diário |
| Antes da fase 7 | Escrever e revisar os registros de gramática das unidades prontas; conferir os casos com nativos | Revisor |
| Fase 7a | Correção de texto com citação, sem vetores | Serviço pago aprovado |
| Fase 7b | Professor de gramática, depois roleplay | 7a dentro dos critérios |
| Fase 7c | Vetores, se a busca exata falhar no teste | Teste de busca |

## 10. Decisões suas

1. **Corrigir a regra de "conhecido"?** Recomendo que sim, na fase 5. Alguns itens voltarão de "conhecido" para "aprendendo" no painel.
2. **Qual das duas skills fica?** Existe outra com o mesmo nome em `skills/kotono-linguistic-pedagogy/`, que não fui eu que criei. O Claude Code carrega a de `.claude/skills/`. Recomendo manter só uma.
3. **Orçar a revisão nativa?** Recomendo um lote piloto com as duas unidades 1.
4. **Perguntar a língua nativa no perfil?** Pede migração. Recomendo decidir no Alpha.
5. **Consultar a Japan Foundation** sobre o uso comercial do みんなのCan-do? Só se quisermos citar os textos; os nossos can-dos são próprios.
6. **의사이에요 é erro?** O gabarito diz que sim e a outra skill diz que é aceitável. Fica para o revisor nativo.

## 11. Como conferir

```powershell
npx tsx --tsconfig tsconfig.json .claude/skills/kotono-linguistic-pedagogy/scripts/check.ts --online
```

```powershell
npx tsx --tsconfig tsconfig.json .claude/skills/kotono-linguistic-pedagogy/scripts/run-evals.ts
```
