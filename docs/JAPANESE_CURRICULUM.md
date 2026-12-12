# Currículo de japonês — Kotono

Interface: português. Hierarquia: **Nível → Unidade → Tema → Aula → Exercício → Avaliação**.

## 1. Mapa de níveis (visão; só a unidade 1 é implementada no MVP)

| Nível Kotono | Referência aproximada | Meta can-do geral | Escrita |
| --- | --- | --- | --- |
| 1 — Primeiros passos | N5 (início), A1 | Apresentar-se, cumprimentar, falar de coisas do dia a dia com frases simples | Hiragana, katakana e cerca de 80 kanji |
| 2 — Básico | N5 a N4, A1 a A2 | Rotina, compras, transporte, planos simples | Cerca de 300 kanji (estimativa) |
| 3 — Pré-intermediário | N4, A2 | Contar experiências, dar e pedir favores, opiniões simples | Cerca de 500 kanji |
| 4 — Intermediário | N3, B1 | Conversas do cotidiano com nuance; textos adaptados | Cerca de 650 a 1.000 kanji |
| 5 — Intermediário alto | N2, B2 | Trabalho, universidade, notícias simples, keigo funcional | — |
| 6 — Avançado | N1, C1 | Textos autênticos, discussão abstrata | — |

Os números de kanji são estimativas: o JLPT não publica listas oficiais desde 2010. As equivalências são aproximadas.

### Temas semanais recorrentes (espiral)

Apresentação · Amizades · Hobbies · Comida · Rotina · Compras · Transporte · Viagem · Sentimentos · Universidade · Trabalho · Cultura · Anime e entretenimento. Cada tema volta nos níveis superiores com linguagem mais complexa.

### Eixos transversais

Pronúncia (moras, vogais longas, っ, ん, r batido) · Hiragana · Katakana · Kanji (radicais, leituras em contexto) · Vocabulário · Partículas · Gramática · Conjugação · Escuta · Conversação · Leitura · Escrita · Formal × casual · Keigo (a partir do nível 4) · Pitch accent (marcado nos dados desde o nível 1, ensinado ativamente a partir do nível 2) · Cultura.

### Trilhas complementares de exame

JLPT N5 → N1: mapa de cobertura, simulados e listas de revisão. Ficam fora do MVP. O mapeamento do conteúdo para os níveis do JLPT é registrado desde já em cada item (`exam_tags`).

## 2. Unidade 1 (MVP): "Prazer, eu sou..." — はじめまして

**Can-do da unidade:** ler e escrever hiragana básico, cumprimentar, apresentar-se (nome, origem, ocupação) e perguntar o mesmo de alguém, em registro educado.

**Duração estimada:** 7 aulas de 10 a 15 minutos, mais a avaliação.

| Aula | Tema | Objetivo can-do | Conteúdo | Exercícios principais |
| --- | --- | --- | --- | --- |
| 1.1 | Sons do japonês | Reconhecer as 5 vogais e o ritmo de moras | あ い う え お; noção de mora; vogal longa | Associar áudio e kana, reconhecimento, shadowing |
| 1.2 | Hiragana: か, さ | Ler palavras simples com か-こ e さ-そ | か き く け こ さ し す せ そ; palavras: あさ, いす, かさ, すし, せき | Reconhecimento, ordem dos traços (animação), ditado em kana, leitura de palavras |
| 1.3 | Hiragana: た, な + cumprimentos | Cumprimentar conforme a hora | た ち つ て と な に ぬ ね の; おはようございます, こんにちは, こんばんは, ありがとうございます, すみません | Associação, áudio ↔ texto, escolha por situação |
| 1.4 | Hiragana: は, ま + はじめまして | Apresentar-se dizendo o nome | は ひ ふ へ ほ ま み む め も; はじめまして、〇〇です。よろしくおねがいします。 は lido "wa" como partícula | Montar a frase, lacuna, diálogo |
| 1.5 | Hiragana: や, ら, わ, ん + origem | Dizer de onde é | や ゆ よ ら り る れ ろ わ を ん; 〜じん (ブラジルじん aparece em katakana como palavra-imagem, com romaji); わたしは 〜じん です | Montar a frase, conjugação positiva/negativa (〜じゃないです), identificar o erro |
| 1.6 | Perguntas e ocupação | Perguntar e responder sobre ocupação e origem | 〜ですか; がくせい, かいしゃいん, せんせい; の (にほんごの せんせい); はい / いいえ | Lacuna com partículas, áudio ↔ texto, produção com respostas aceitas |
| 1.7 | Consolidação: roleplay | Apresentar-se num evento de intercâmbio | Mistura de tudo; dakuten (が, ざ, だ, ば) e handakuten (ぱ) para reconhecimento | Roleplay roteirizado, leitura com interpretação, ditado, produção |
| A1 | Avaliação da unidade | Mostrar domínio em leitura, escuta, vocabulário e gramática | 20 itens interleaved | Nota por habilidade; itens errados entram no SRS |

**Gramática da unidade:** 〜は〜です / 〜じゃないです / 〜ですか / の (posse e relação) / partícula は como tópico (só o uso básico; o contraste は × が fica para o nível 2).

**Vocabulário-alvo:** cerca de 40 palavras e expressões. O katakana é só reconhecimento de nomes de países e de nomes próprios, com apoio; o ensino formal do katakana é a unidade 2.

**Cultura:** reverência ao se apresentar, uso do sobrenome e de さん (nunca para si mesmo), troca de cartões.

**Observações pedagógicas:**
- O hiragana é distribuído ao longo das aulas e aparece já em palavras e frases reais, e não como tabela isolada.
- O romaji aparece embaixo de cada palavra até o aluno dominar os kana dela.
- Pitch accent: os dados guardam o padrão de cada palavra, mas a unidade 1 não cobra isso.

## 3. Unidade 2 em diante (rascunho, fora do MVP)

- U2: Katakana + comida e bebida (〜をください, números 1–100, preços)
- U3: Rotina (verbos em ます, horas, に e を)
- U4: Lugares (ここ/そこ/あそこ, あります/います, に e で)
- U5: Hobbies (すき/きらい, adjetivos い/な, が)
- U6: Fim de semana (passado ました, で, いっしょに〜ませんか)
- Primeiros kanji a partir da U3 (日, 月, 人, 本, 学, 生...), sempre dentro de palavras do tema.

## 4. Revisão nativa

Status de todo o conteúdo acima: **não revisado por nativo**. O texto foi escrito com apoio de IA e precisa da revisão de um professor nativo antes do Beta.
