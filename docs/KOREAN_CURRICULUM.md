# Currículo de coreano — Kotono

Interface: português. Hierarquia: **Nível → Unidade → Tema → Aula → Exercício → Avaliação**.

## 1. Mapa de níveis (visão; só a unidade 1 é implementada no MVP)

| Nível Kotono | Referência aproximada | Meta can-do geral |
| --- | --- | --- |
| 1 — Primeiros passos | TOPIK 1 (início), A1 | Ler Hangul, apresentar-se, falar de coisas e pessoas próximas |
| 2 — Básico | TOPIK 1 a 2, A1 a A2 | Rotina, compras, transporte, planos |
| 3 — Pré-intermediário | TOPIK 2, A2 | Experiências, razões, pedidos e permissões |
| 4 — Intermediário | TOPIK 3 a 4, B1 a B2 | Conversas com nuance (-는데, discurso indireto), textos adaptados |
| 5 — Intermediário alto | TOPIK 5, B2 a C1 | Trabalho, universidade, notícias |
| 6 — Avançado | TOPIK 6, C1 ou mais | Textos acadêmicos e jornalísticos, 사자성어 |

As equivalências são aproximadas.

### Eixos transversais

Hangul · Pronúncia (três séries de consoantes, ㅓ × ㅗ, ㅡ) · 받침 (sem vogal de apoio) · Regras fonológicas (연음 no nível 1; 비음화, 경음화 e ㅎ no nível 2) · Vocabulário (com 한자 a partir do intermediário) · Partículas · Gramática · Conjugação · Formalidade (해요체 como padrão; 합쇼체 e 반말 por reconhecimento) · Honoríficos (-(으)시- no nível 2) · Escuta · Conversação · Leitura · Escrita · Cultura.

### Trilhas complementares de exame

TOPIK I (1 a 2) e TOPIK II (3 a 6): mapa de cobertura, simulados e 쓰기 53/54 no avançado. Ficam fora do MVP, mas cada item recebe `exam_tags`.

### Temas semanais (espiral)

Os mesmos do japonês, para permitir o modo comparativo no futuro.

## 2. Unidade 1 (MVP): "Prazer!" — 처음 뵙겠습니다

**Can-do da unidade:** ler e escrever qualquer sílaba básica de Hangul, cumprimentar, apresentar-se (nome, nacionalidade, ocupação) e fazer perguntas simples, em 해요체.

**Duração estimada:** 7 aulas de 10 a 15 minutos, mais a avaliação.

| Aula | Tema | Objetivo can-do | Conteúdo | Exercícios principais |
| --- | --- | --- | --- | --- |
| 1.1 | Vogais básicas | Ler e pronunciar as 6 vogais | ㅏ ㅓ ㅗ ㅜ ㅡ ㅣ; o ㅇ silencioso; 아이, 오이, 우유 | Áudio ↔ letra, pares mínimos (어/오), ordem dos traços, shadowing |
| 1.2 | Consoantes básicas | Montar sílabas consoante + vogal | ㄱ ㄴ ㄷ ㄹ ㅁ ㅂ ㅅ ㅈ ㅎ; montagem de blocos; 나무, 바다, 모자, 하마 | Montar o bloco silábico, reconhecimento, ditado |
| 1.3 | Vogais compostas e iotizadas + cumprimentos | Cumprimentar e agradecer | ㅑ ㅕ ㅛ ㅠ ㅐ ㅔ ㅘ ㅝ ㅢ (as mais frequentes); 안녕하세요, 감사합니다, 네 / 아니요, 죄송합니다 | Associação, escolha por situação, áudio ↔ texto |
| 1.4 | Consoantes aspiradas e tensas | Distinguir as três séries | ㅋ ㅌ ㅍ ㅊ / ㄲ ㄸ ㅃ ㅆ ㅉ; pares mínimos 불 / 풀 / 뿔, 달 / 탈 / 딸 | Pares mínimos por áudio, ditado |
| 1.5 | 받침 e 연음 | Ler palavras com consoante final | Os 7 sons representativos de 받침; 연음 básico (한국어 → [한구거]); evitar a vogal de apoio | Leitura em voz alta (shadowing), áudio ↔ texto, identificar a pronúncia |
| 1.6 | Apresentar-se | Dizer nome, nacionalidade e ocupação | 저는 〇〇이에요/예요; 은/는; 브라질 사람, 학생, 회사원, 선생님; 이에요 × 예요 conforme o 받침 | Escolher 이에요/예요, montar a frase, lacuna, identificar o erro |
| 1.7 | Perguntar e negar + roleplay | Perguntar e responder sobre alguém | 〇〇이에요/예요? ; 아니요, 〇〇이/가 아니에요; 이름이 뭐예요?; roleplay num evento de intercâmbio | Roleplay roteirizado, produção com respostas aceitas, leitura com interpretação |
| A1 | Avaliação da unidade | Mostrar domínio por habilidade | 8 exercícios interleaved no MVP (meta: 20) | Nota por habilidade; itens errados entram no SRS |

**Gramática da unidade:** N은/는 N이에요/예요 · N이/가 아니에요 · pergunta com entonação · 뭐예요?

**Vocabulário-alvo:** cerca de 40 palavras e expressões.

**Cultura:** reverência leve, uso de títulos (선생님), por que não se usa 너 com desconhecidos, e idade e hierarquia (só mencionadas).

**Dicas de pronúncia para lusófonos** (entram nas aulas):
- 디 e 티 não viram "dji" e "tchi".
- O 받침 não ganha vogal: 책 não é "tchéki".
- ㄹ entre vogais é o "r" de "caro"; no fim da sílaba, um "l".

## 3. Unidade 2 em diante

A U2 foi escrita na fase 5 (`content/ko/unit-02a.ts` e `unit-02b.ts`, 8 aulas e a Missão), sem revisão nativa. As demais são rascunho, fora do MVP.

- U2: Coisas e lugares (이거/그거/저거, 있어요/없어요, 에, números sino-coreanos)
- U3: Comida (주세요, números nativos e contadores, 얼마예요?)
- U4: Rotina (해요체 dos verbos no presente, 을/를, 에서, horas)
- U5: Fim de semana (passado -았/었어요, 안 e 못, -고 싶어요)
- U6: Hobbies e planos (-(으)ㄹ 거예요, -고, 좋아하다)

## 4. Futuro: japonês para falantes de coreano

O modo comparativo reaproveita os itens do currículo de japonês com explicações próprias em coreano: partículas (は ↔ 은/는, が ↔ 이/가, を ↔ 을/를), vocabulário sino-coreano (図書館 ↔ 도서관) e falsos amigos (工夫: くふう × 공부). Isso exige o campo `explanations[locale][source_language]` nos dados (ver [LEARNING_ENGINE.md](LEARNING_ENGINE.md)).

## 5. Revisão nativa

Status: **não revisado por nativo**. Escrito com apoio de IA; precisa de revisão de um professor nativo antes do Beta.
