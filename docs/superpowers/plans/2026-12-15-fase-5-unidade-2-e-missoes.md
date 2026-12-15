# Fase 5 — Unidade 2, Missões, Error to Mastery e "Você": plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Status:** concluído em 2026-12-15 (6 etapas). Aprovado pelo dono em 2026-12-15 (meta de variantes: 40% dos exercícios com situação; japonês primeiro; inglês junto).

**Goal:** conteúdo e motor para o Alpha durar semanas: unidade 2 dos dois idiomas, Missão no fim de cada unidade, erros recorrentes com jornada até a superação e a tela "Você".

**Spec:** `docs/STRATEGY_REVISION.md` §4.1–4.5, §6, §7 (critérios Domínio, Missão, Trilhas, Registro e Error to Mastery), §8 e §11.2.

## Situação de partida (medida em 2026-12-15)

| | Japonês U1 | Coreano U1 |
| --- | --- | --- |
| Exercícios base | 59 | 52 |
| Com situação (onde uma variante de trilha faz sentido) | 29 | 26 |
| Com variantes de trilha | 1 | 1 |
| Textos em inglês | 0 de 413 | 0 de 353 |

Lacunas que mudam o conteúdo da unidade 2:

- **O hiragana não está completo.** A unidade 1 só ensinou が じ ば ぱ. Faltam o resto do dakuten, っ e ゃ ゅ ょ. Sem eles não dá para ler ください, おちゃ nem ひゃく.
- **Faltam vogais compostas do Hangul:** ㅒ ㅖ ㅙ ㅚ ㅞ ㅟ. A unidade 1 já usa 회사원 (ㅚ).
- **"Números de 1 a 100" não bastam para preços em iene.** Um café custa centenas de ienes, então entram ひゃく até せん, com as formas irregulares (さんびゃく, ろっぴゃく, はっぴゃく).
- **Não dá para avaliar katakana hoje.** O campo de resposta só produz hiragana a partir do romaji minúsculo, e a correção trata ブラジル e ぶらじる como iguais. O ー também atrapalha: `toHiragana("コーヒー")` dá こうひい.

## Decisões de arquitetura

- **Katakana.**
  - `textKeySchema` ganha `script: "katakana"` (opcional). Com ele, a correção exige katakana e o campo converte romaji para katakana (`-` vira ー).
  - Hiragana no lugar de katakana recebe explicação própria ("a palavra está certa, mas ela se escreve em katakana").
  - Sem o campo, tudo continua tolerante, inclusive a conferência de fala.
  - Itens `kana` ganham `script`, para a tela Escrita separar hiragana e katakana.
- **Números.** Aceitar algarismo e escrita por extenso (100 / ひゃく; 3 / 삼) quando o alvo é entender. Exigir por extenso só quando o alvo é dizer ou escrever.
- **Missão.**
  - É uma aula com `isAssessment` e `mission: { scene, goal }`. Usa os tipos de exercício atuais mais o passo Speak.
  - Nota por competência em `src/modules/learning/mission.ts` (puro): passa com 70% ou mais em **cada competência medida**. Vale a primeira tentativa de cada exercício.
  - Exercício pulado por falta de voz deixa a escuta como "não medida", não como erro. Speak nunca entra na nota.
  - O servidor calcula a nota a partir das tentativas gravadas desde o início daquela rodada; o navegador não envia nota.
  - Persistência: migração com `lesson_progress.mission jsonb` (início da rodada, notas e aprovação). A tabela já tem RLS por dono; o caso novo entra em `rls.test.ts`.
  - Não bloqueia: a U2.1 depende da última aula da U1, não da Missão. Reprovado aparece como "pendente", com a prática sugerida. Aprovado ganha o carimbo especial.
- **Ids estáveis.** A avaliação da U1 vira Missão mantendo `*.l1.u1.a` e os ids dos exercícios que continuam. Apagar exercício no banco apaga em cascata as tentativas do aluno, então só se aplica o `lean.sql`, que apenas acrescenta. Nada de `delete` sem aprovação.
- **Error to Mastery.**
  - Limite único de 3 erros em 7 dias, como diz a especificação (hoje o código usa 2 para tags nomeadas).
  - `content/drills.ts`: para cada tag, o contraste explicado e pelo menos 2 exercícios. Escrito por nós, nunca gerado na hora.
  - "Superado" = 3 acertos em dias diferentes depois do último erro, calculado de `attempts` e `error_events` (puro, sem tabela nova).
  - O `content:build` falha se uma tag do conteúdo não tiver nome em pt e en e prática.
  - Corrigir a prática de pontos fracos, que hoje mistura erros dos dois idiomas ao escolher os 5 principais.
- **Aula dominada.** Estado calculado: todas as habilidades que a aula treina estão "conhecidas" (pelo menos 1 revisão espaçada certa).
- **Tela "Você".** A `/account` cresce em vez de ganhar uma página paralela: objetivo, trilha e tempo; o que você domina; erros recorrentes e superados; preferências; exportar (JSON com todas as tabelas do aluno, pelo cliente com RLS) e apagar.
- **Idiomas das explicações.** O conteúdo novo nasce em pt-BR e inglês. A cobertura de 100% em inglês passa a ser exigida na unidade 2.

## Conteúdo da unidade 2 (tudo `reviewedBy: null`)

**Japonês — "Um café, por favor" (カフェで).** Can-do: ler katakana, pedir comida e bebida e entender o preço.

| Aula | Conteúdo |
| --- | --- |
| 2.1 | Dakuten e handakuten que faltam; みず, ごはん, たまご |
| 2.2 | っ, ゃ ゅ ょ e vogal longa; おちゃ, ぎゅうにゅう |
| 2.3 | Katakana ア カ サ e ー; ケーキ, アイス |
| 2.4 | Katakana タ ナ ハ; コーヒー, トマト; 〜を ください |
| 2.5 | Katakana マ ヤ ラ ワ ン, dakuten e sons pequenos; パン, ラーメン, メニュー; これ / それ / あれ |
| 2.6 | Números de 1 a 100; ひとつ, ふたつ, みっつ |
| 2.7 | Preços: いくらですか, 〜えん, ひゃく até せん com as irregulares |
| 2.8 | No café: conversa completa; いらっしゃいませ por reconhecimento; registro |
| Missão | Pedir um café, perguntar o preço e entender a resposta |

**Coreano — "O que é isto? Onde fica?" (이거 뭐예요?).** Can-do: perguntar o que é e onde fica, e entender andar, sala e telefone.

| Aula | Conteúdo |
| --- | --- |
| 2.1 | Vogais ㅒ ㅖ ㅙ ㅚ ㅞ ㅟ |
| 2.2 | 이거 / 그거 / 저거; 이거 뭐예요? |
| 2.3 | 있어요 / 없어요 com 이/가; objetos da sala |
| 2.4 | Lugares; 에 있어요; 어디예요? |
| 2.5 | 위, 아래, 옆, 안 |
| 2.6 | Números sino-coreanos de 0 a 10; telefone |
| 2.7 | 11 a 100; 층 e 번; pronúncia irregular de 십육 |
| 2.8 | Num prédio: conversa completa; registro |
| Missão | Achar a sala do curso: perguntar onde fica, entender o andar e anotar o telefone |

Comida e preços em coreano ficam na unidade 3, como no currículo.

## Etapas (cada uma termina testada, com commit e utilizável)

1. **Motor:** katakana (correção e campo), Missão (motor, migração, tela, carimbo), Missão da U1 nos dois idiomas.
2. **Japonês, unidade 2** e a Missão, com variantes de trilha, registro e os dois idiomas de explicação.
3. **Error to Mastery e tela "Você".**
4. **Coreano, unidade 2** e a Missão.
5. **Retroativo da unidade 1:** variantes de trilha e tradução para o inglês.
6. **Fechamento:** E2E onboarding → aula → missão → revisão → painel nos dois idiomas, desktop e celular; axe; documentação.

A cada etapa de conteúdo: `content:build`, `content:lean` e aplicação das linhas novas no Supabase.

## Decisões que dependem do dono

| Decisão | Recomendação | Por quê |
| --- | --- | --- |
| **Meta de variantes (muda o critério aprovado)** | 40% dos exercícios **com situação**, e não de todos | Na U1 são cerca de 22 exercícios e 44 variantes, em vez de 45 e 90. Reconhecer ア ou fazer ditado não muda de uma trilha para outra |
| Ordem | Japonês primeiro | É o idioma que o dono estuda; o Alpha pode começar depois da etapa 2 |
| Inglês | Escrever junto na U2; traduzir a U1 na etapa 5 | O MVP aprovado é pt-BR + inglês, e traduzir depois custa mais |

Aprovar o plano inclui autorizar a migração que acrescenta a coluna `mission` (não apaga nem altera dados existentes) e o push de cada etapa para o GitHub privado. Publicar na internet e qualquer serviço pago continuam fora.

## Riscos

- **Conteúdo sem revisão nativa:** dobra de tamanho nesta fase. Continua marcado e precisa de um professor nativo antes do Beta.
- **Katakana em três aulas é denso.** Cada aula usa no máximo 5 caracteres por bloco, com prática imediata; se os dados do Alpha mostrarem muitos erros, dividir.
- **Escuta no Opera:** sem voz, a Missão mostra a escuta como "não medida".
