# Motor pedagógico

O motor já existe em `src/modules/learning` e `docs/LEARNING_ENGINE.md`. Esta página diz como usá-lo e o que falta. Regras novas aqui são **propostas** até o dono aprovar.

## O que já existe e o que falta

| Capacidade | Existe hoje | Falta |
| --- | --- | --- |
| Diagnóstico | Nivelamento de escrita (10 perguntas, 80%); teste de domínio previsto | Sondagem por habilidade; língua nativa no perfil |
| Objetivos mensuráveis | `canDo` em texto | Condição e critério ([can-do](../schemas/can-do.schema.json)) |
| Aulas progressivas | Pré-requisitos, blocos, 13 tipos de exercício | Unidade 2 em diante, escrita por pessoas com a skill |
| Recuperação e espaçamento | FSRS por item e faceta | Corrigir a regra de "conhecido" (abaixo) |
| Erros recorrentes | Tags + janela de 7 dias | Separar erro sistemático de lapso; prática por tag (fase 5) |
| Adaptação | Plano diário, trilhas | Retirar e devolver apoio conforme o acerto |
| Quatro habilidades | Leitura, escrita curta, escuta | Produção longa e conversa avaliadas |
| Memorização × domínio | `new / learning / known` | Degrau de transferência |
| Carga cognitiva | Limite de revisões no plano | Orçamento de novidade por aula |
| L1 | Idioma da explicação | [l1-transfer.md](l1-transfer.md) |

## Problema encontrado: "conhecido" sem espaçamento

PEDAGOGY §3 e LEARNING_ENGINE §5 exigem uma revisão **espaçada** certa. `facetStatus` só olha `reps >= 2` e o estado do FSRS. Medido em 2026-12-15:

- dois acertos com 3 minutos de diferença → `known`;
- errar e acertar 10 minutos depois → `known`;
- 14 de 85 alvos do japonês e 10 de 74 do coreano são treinados duas vezes ou mais na mesma aula, logo podem sair dela como "conhecidos".

Proposta: só conta o acerto que veio **pelo menos um dia de estudo depois** da revisão anterior. `review_logs` já tem as datas. O cartão guarda só a última revisão, então o cálculo precisa ler o histórico ou gravar um contador novo. Teste que falha primeiro; depois a correção.

## Degraus de domínio

| Degrau | Prova exigida |
| --- | --- |
| Exposto | Viu, não praticou. Não entra no FSRS |
| Aprendendo | Acertou, mas sem intervalo |
| Conhecido | Acerto sem dica, em outro dia |
| Transferido | Usou em **frase ou cena que não viu na aula**, em outro dia |
| Dominado | Conhecido em todas as facetas treinadas + transferido em produção |

"Transferido" separa memorizar de saber usar. Sinais de que é só memorização: acerta a frase da aula e erra a variante; acerta reconhecendo e falha produzindo; acerta sempre o mesmo exercício. Para medir, cada ponto gramatical precisa de pelo menos um exercício de **cena inédita** marcado como tal.

## Diagnóstico

1. Perguntar língua nativa, outras línguas, objetivo, tempo e exposição (família, mídia, curso).
2. Sondar por habilidade, do fácil ao difícil, e parar em dois erros seguidos no mesmo degrau: ler → ouvir → escrever → responder.
3. Resultado **por habilidade**, nunca um nível único. Falante de herança costuma ouvir bem e escrever pouco.
4. Sem evidência é "não medido", não zero. Falta de voz no navegador não conta como erro.
5. A primeira semana confirma ou corrige o diagnóstico.

## Objetivo mensurável

`ação + condição + critério`. Ruim: "entender partículas". Bom: "Dizer de onde é, respondendo a um desconhecido, sem dica, com 이에요/예요 certo em 3 de 4 nomes novos".

## Orçamento de novidade (hipótese, calibrar no Alpha)

- Um ponto gramatical novo por aula; até 5 caracteres por bloco; 5 a 8 palavras novas.
- Novidade em um eixo de cada vez: palavra nova em gramática conhecida, ou o contrário.
- Apresentar, praticar logo, só então a próxima. Aviso de excesso: dois erros seguidos em itens diferentes do mesmo bloco.

## Adaptação (hipótese, calibrar no Alpha)

Usar só **primeiras tentativas**, por faceta, nas últimas 20:

| Acerto | Ação |
| --- | --- |
| 90% ou mais, sem dica | Tirar um apoio (romanização, opções, texto do áudio) ou mudar a cena |
| 75 a 90% | Manter |
| Abaixo de 75% | Devolver um apoio; contrastar o par; não baixar o objetivo |
| Abaixo de 50% | Voltar ao pré-requisito |

Queda numa sessão mista é esperada (`nakata-suzuki-2019`): olhar o acerto do dia seguinte antes de facilitar.

Explicação: primeiro a curta. Se o mesmo erro voltar, trocar de **tipo** (contraste, exemplo, imagem, regra), não repetir mais devagar.

## Erros

- **Lapso:** uma vez, ou só sob pressa. Pista e nova tentativa.
- **De item:** a mesma palavra três vezes. FSRS resolve.
- **Sistemático:** a mesma tag em **dois itens ou contextos diferentes**, três vezes em 7 dias. Prática da tag com contraste.
- **Superado:** três acertos em dias diferentes depois do último erro (fase 5).

Tag nova: segue `familia.contraste` em minúsculas, com nome em pt e en e prática, ou o `content:build` falha. Modelo: [error-tag](../schemas/error-tag.schema.json).

## Avaliar as quatro habilidades

| Habilidade | Evidência automática | O que precisa de pessoa ou IA conferida |
| --- | --- | --- |
| Leitura | Compreensão de texto novo, leitura de caracteres | Inferência |
| Escrita | Ditado, conjugação, produção com gabarito | Texto livre |
| Escuta | Áudio sem texto na tela | — |
| Conversação | Escolhas no roleplay (mede **reconhecer**), fala entendida pelo navegador (mede **ser compreendido**) | Interação real: responder, reparar, manter o turno |
| Pronúncia | Nada | **Não medida.** Nunca dar nota |

## "Gerar aulas"

Significa escrever offline em `/content`, com a skill, validar com `content:build` e mandar para revisão nativa. Aula não é gerada na hora para o aluno (STRATEGY_REVISION §4.1 e plano da fase 5).
