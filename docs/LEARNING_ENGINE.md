# Learning Engine — Kotono

O "cérebro" do produto. Ele decide o que o aluno vê, avalia as respostas, agenda as revisões e mede o domínio. Toda a lógica fica em TypeScript puro (`src/modules/learning`), sem depender de React nem do banco, para ser testável e reaproveitável num app mobile.

## 1. Conceitos

| Conceito | O que é |
| --- | --- |
| **Learning item** | A menor unidade que se aprende: um kana, um jamo, um kanji, uma palavra, uma expressão ou um ponto gramatical |
| **Faceta** | Uma habilidade sobre um item. Cada item tem as facetas que fazem sentido para ele |
| **Memory state** | O estado FSRS de uma faceta para um aluno (estabilidade, dificuldade, vencimento) |
| **Exercício** | Uma tarefa que exercita uma ou mais facetas de um ou mais itens |
| **Aula** | Uma sequência de blocos (apresentação, diálogo, explicação, exercícios...) |
| **Tentativa** | Uma resposta do aluno a um exercício, com resultado, tempo, dicas e tags de erro |
| **Competência** | Um agregado por habilidade: vocabulário, gramática, leitura, escrita, escuta, conversação, pronúncia e retenção |

### Facetas

| Faceta | Pergunta | Exemplo |
| --- | --- | --- |
| `meaning_recognition` | O que significa? | すし → "sushi" |
| `meaning_recall` | Como se diz? | "sushi" → すし |
| `reading` | Como se lê? | 学生 → がくせい; 한국어 → [한구거] |
| `listening` | O que você ouviu? | áudio → significado ou texto |
| `writing` | Como se escreve? | áudio ou romanização → kana ou Hangul |
| `usage` | Usa corretamente em frase? | partícula, conjugação, registro |

Um kana tem `reading`, `writing` e `listening`. Uma palavra tem as seis. Um ponto gramatical tem `usage` e `meaning_recognition`.

## 2. Repetição espaçada: FSRS

**Decisão:** usar o FSRS através da biblioteca [`ts-fsrs`](https://github.com/open-spaced-repetition/ts-fsrs) (MIT, versão 6.0.1, que usa o modelo FSRS-7 por padrão).

**Por que o FSRS e não o SM-2:** ele modela a estabilidade e a dificuldade por item e calcula a probabilidade de lembrar (retrievability). Isso permite medir a retenção de verdade e escolher a retenção-alvo. É o algoritmo atual do Anki.

**Uso da API v6** (conferido na documentação oficial):
- `DefaultScheduler()` cria o agendador.
- `scheduler.newCard({ now })` cria o estado inicial.
- `scheduler.review({ card, grade, now })` devolve `{ card, revlog }`. É preciso salvar os dois.
- `scheduler.model.forgettingCurve(...)` dá a probabilidade de lembrar, usada no cálculo de domínio.

**Granularidade:** um estado FSRS por (aluno, item, faceta). Assim, o domínio é por modalidade, como o briefing pede ("domínio por modalidade de exercício").

**Retenção-alvo:** 0,90 por padrão, ajustável de 0,80 a 0,95 nas configurações avançadas.

**Otimização de parâmetros:** fica depois do MVP. Quando houver cerca de 1.000 revisões por aluno, otimizar os parâmetros por aluno (ou por coorte), com o otimizador do FSRS rodando no servidor.

### Nota automática (o aluno não precisa clicar em "fácil" ou "difícil")

| Situação | Nota FSRS |
| --- | --- |
| Errou, ou desistiu e pediu a resposta | `Again` |
| Acertou com dica, ou acertou só na segunda tentativa | `Hard` |
| Acertou sem dica, num tempo normal | `Good` |
| Acertou sem dica, rápido (abaixo do percentil 25 do tempo esperado para o tipo) **e** marcou "tenho certeza" | `Easy` |

A confiança ("tenho certeza" / "chutei") é opcional. Um "chutei" rebaixa um acerto para `Hard`. Os tempos esperados por tipo de exercício começam com valores fixos e são calibrados com dados do Alpha.

### Quando uma faceta entra no SRS

Só depois de o aluno vê-la **e** praticá-la numa aula. Itens só apresentados, sem prática, não entram.

## 3. Motor de exercícios

Interface comum (resumo):

```ts
interface ExerciseDefinition<TPayload, TAnswer> {
  type: ExerciseType
  targets: { itemId: string; facet: Facet }[]   // o que este exercício treina
  payload: TPayload                             // dados de exibição validados por Zod
  evaluate(answer: TAnswer, ctx: EvalContext): Evaluation
}

interface Evaluation {
  correct: boolean
  score: number              // 0..1 (crédito parcial, ex.: ditado)
  feedback: Feedback         // explicação do porquê, sempre presente
  errorTags: ErrorTag[]      // ex.: 'particle.wa_ga', 'kana.sa_chi', 'batchim.missing'
  naturalness?: 'natural' | 'acceptable_unnatural'
}
```

Cada tipo é um módulo com schema Zod, componente de UI e `evaluate()` puro, com testes unitários.

### Tipos no MVP

| # | Tipo | Avaliado? | Observação |
| --- | --- | --- | --- |
| 1 | Múltipla escolha | Sim | Cada distrator tem um feedback próprio |
| 2 | Preencher lacuna | Sim | Opções ou digitação |
| 3 | Organizar palavras | Sim | Aceita ordens alternativas cadastradas |
| 4 | Associar pares | Sim | Palavra ↔ significado, kana ↔ som |
| 5 | Áudio ↔ texto | Sim | Ouvir e escolher |
| 6 | Ditado | Sim | Crédito parcial por mora ou jamo |
| 7 | Tradução contextualizada | Sim | Sempre com situação ("você está num café e...") |
| 8 | Produção de frase | Sim | Respostas aceitas + normalização; o que não bater vai para "revisão manual" e não é marcado como errado com certeza |
| 9 | Identificar o erro | Sim | Clicar no trecho errado |
| 10 | Reconhecer caractere | Sim | Kana, Hangul ou kanji |
| 11 | Conjugação | Sim | Forma pedida → digitação |
| 12 | Roleplay roteirizado | Sim | Escolhas num diálogo ramificado |
| 13 | Qual forma usar? (`register_choice`) | Sim | A mesma frase em 2 ou 3 registros; quem fala, com quem e onde decide. As opções não mostram o rótulo do registro. Explicação por opção. Alvo: a faceta `usage` |
| — | Ordem dos traços | Não | Animação + traçado guiado, sem nota no MVP |
| — | Shadowing + Speak | Não | Repetir junto; no Chrome e no Edge, o reconhecimento do navegador confere se a frase foi entendida ("entendi: X" ou "o reconhecimento entendeu X", nunca "você pronunciou errado"). Fora deles, gravar e comparar. Não entra no FSRS |

Ficam para depois: escrita manual com correção de traço, leitura com interpretação longa (Immersion), conversa livre e avaliação de pronúncia.

As opções de escolha e de roleplay vão ao navegador embaralhadas em ordem estável (`publicExercise`), porque no conteúdo a resposta certa costuma ser escrita primeiro. Um teste garante que chutar sempre a mesma posição não passa da metade.

### Correção de respostas digitadas

1. Normalização Unicode NFKC, aparar espaços, ignorar pontuação final, unificar caracteres de largura total e meia largura.
2. **Japonês:** conversão de romaji para kana na entrada com a biblioteca `wanakana` (MIT). Respostas em kana e em kanji equivalentes são aceitas quando o item define as duas.
3. **Coreano:** decomposição em jamo com `es-hangul` (MIT) para dar crédito parcial e apontar o jamo errado (por exemplo, 받침 faltando).
4. Lista de respostas aceitas por exercício, com padrões de tokens opcionais (por exemplo, `(わたしは)がくせいです`).
5. Respostas válidas, mas pouco naturais, são aceitas com uma observação (`acceptable_unnatural`).
6. Resposta não reconhecida em produção livre: o sistema mostra a resposta modelo e pergunta "a sua quer dizer o mesmo?". O aluno pode se autoavaliar; essa nota vale no máximo `Hard`. Assim, o sistema não pune uma resposta correta que ele não conhece.

## 4. Motor de aulas

Uma aula é um JSON validado por Zod:

```ts
type Lesson = {
  id: string; unitId: string; version: number
  canDo: LocalizedText
  prerequisites: string[]          // ids de aulas ou itens
  blocks: LessonBlock[]            // objective | review | vocab_intro | dialogue | grammar
                                   // | exercise_set | listening | production | roleplay | summary
}
```

- O bloco `review` é preenchido em tempo de execução com 2 a 4 itens vencidos relacionados à aula (interleaving).
- O progresso dentro da aula é salvo por bloco, então é possível retomar.
- Ao concluir a aula, as facetas praticadas entram no FSRS, o progresso da unidade é atualizado e as competências são recalculadas.

## 5. Domínio e competências

- **Domínio de uma faceta** = probabilidade de lembrar hoje (retrievability FSRS), mas só se a faceta já passou por pelo menos 1 revisão espaçada com acerto. Antes disso, conta como "aprendendo".
- **Competência** = média ponderada do domínio das facetas mapeadas para ela:
  - Vocabulário: `meaning_*` das palavras
  - Gramática: `usage` dos pontos gramaticais
  - Leitura: `reading` + exercícios de leitura
  - Escrita: `writing`
  - Escuta: `listening`
  - Conversação: roleplay e produção
  - Pronúncia: **"não medida"** no MVP; o shadowing autoavaliado aparece separado como "prática de pronúncia (autoavaliada)"
  - Retenção: taxa real de acerto nas revisões vencidas
- O XP existe só como registro de esforço e **nunca** entra no domínio.

## 6. Avanço pela trilha

- Uma aula libera quando os pré-requisitos estão concluídos.
- **Teste de domínio:** o aluno pode fazer, a qualquer momento, um teste curto da aula ou da unidade. Com 80% ou mais de acerto, as facetas recebem estado FSRS inicial como `Good` e a aula fica "dominada".
- **Avaliação de unidade:** 20 itens interleaved, com nota por competência. Abaixo de 70% numa competência, o sistema recomenda prática focada, mas não bloqueia o avanço.

## 7. Plano diário

```
minutos_disponíveis
 → revisões vencidas (prioridade: menor retrievability; teto de 60% do tempo)
 → próxima aula da trilha (se couber)
 → prática de pontos fracos (erros recorrentes nos últimos 7 dias)
```

Se as revisões acumularem (mais que o dobro do tempo diário), o plano mostra só revisões e avisa o motivo.

## 8. Erros recorrentes

Cada tentativa errada grava `errorTags`. A mesma tag 3 vezes em 7 dias vira **erro recorrente** e entra nos "pontos fracos" do painel. O limite é o mesmo para erros nomeados e para "errou este item".

- **Treino:** em `/review?mode=practice`, cada erro recorrente mostra o contraste (o que separa as duas formas) e depois até 3 exercícios que detectam o mesmo erro, só de aulas que o aluno já abriu. Tudo é escrito antes, em `content/drills.ts`.
- **Superação:** acertos em 3 dias diferentes, no fuso do aluno, todos depois do dia do último erro. Errar de novo recomeça a contagem. É calculado do histórico (`src/modules/learning/error-journey.ts`), sem tabela nova.
- **Garantia:** `content:build` falha se um erro nomeado no conteúdo não tiver nome e contraste em pt-BR e inglês e pelo menos 3 exercícios.

### Conhecido e aula dominada (fase 5)

- Uma habilidade só é **conhecida** depois de um acerto que veio 20 horas ou mais depois da revisão anterior, sem erro desde então (`spacedHits` em `memory_states.card`). Dois acertos na mesma sessão não bastam.
- Uma **aula dominada** é aquela em que todas as habilidades treinadas pelos exercícios do percurso estão conhecidas. É calculada na hora; não fica gravada.

### Missão (fase 5)

A Missão fecha a unidade. O servidor calcula a nota por habilidade a partir das tentativas da rodada; com 70% ou mais em todas, o aluno ganha o carimbo. Abaixo disso, fica pendente e não bloqueia a unidade seguinte.

## 9. Professor de IA (fase 8, fora do MVP): regras desde já

- Uma interface `LLMProvider` com adaptadores trocáveis. As chaves ficam só no servidor.
- **Contexto do aluno:** nível, itens dominados, erros recorrentes e unidade atual. A IA conversa usando o vocabulário que o aluno já viu, mais no máximo cerca de 5% de itens novos, glosados.
- **Ancoragem:** explicações de gramática citam o tópico correspondente do Grammar Lab. Se a IA não tiver certeza, deve dizer isso e não inventar regra.
- **Pronúncia:** nenhuma nota sem uma evidência de STT ou de serviço de avaliação; caso contrário, só feedback qualitativo marcado como "estimativa".
- **Correção:** imediata ou ao final, à escolha do aluno, no formato Original | Corrigido | Tipo | Por quê.
- **Limite de custo:** cota por usuário e por plano, medida desde o primeiro dia.
- **Avaliação:** um conjunto de testes fixo (frases com erro conhecido) roda a cada troca de modelo ou de prompt.
