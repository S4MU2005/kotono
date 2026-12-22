# Arquitetura técnica — Kotono

## 1. Stack (versões conferidas no npm em 2026-12-12)

| Camada | Escolha | Por quê |
| --- | --- | --- |
| Framework | Next.js 16.5 (App Router) + React 19 | Server Components e Server Actions mantêm a lógica sensível no servidor; publicação na Netlify; SSR bom para SEO futuro |
| Linguagem | TypeScript (strict) | O domínio (exercícios, FSRS) depende de tipos corretos |
| Estilo | Tailwind CSS 4 + shadcn/ui | Componentes acessíveis (Radix) que ficam no repositório e se adaptam ao design system, sem lock-in |
| Banco e auth | Supabase (Postgres + Auth + RLS) via `@supabase/ssr` | Postgres relacional para currículo e progresso; RLS isola os dados de cada aluno; plano gratuito para desenvolver |
| Validação | Zod 4 | Um schema só para conteúdo, formulários e entradas do servidor |
| SRS | `ts-fsrs` 6 (MIT) | Implementação oficial do FSRS em TypeScript |
| Japonês | `wanakana` (MIT) | Entrada romaji → kana e detecção de script |
| Coreano | `es-hangul` (MIT) | Montar e desmontar sílabas e jamo, para correção parcial |
| Ordem dos traços | KanjiVG (CC BY-SA 3.0) para kana e kanji; SVGs próprios para os 40 jamo do Hangul | Dados abertos. A licença exige atribuição e compartilhamento igual **dos dados derivados**; isso fica registrado em `THIRD_PARTY.md` |
| Áudio (MVP) | Pré-gerado com a voz neural do Azure (nível gratuito F0) em `public/audio`; a voz do navegador cobre o idioma que ainda não foi gerado | Mesma voz em qualquer navegador (o Opera não tem voz japonesa). O script roda na máquina do dono; a chave não vai para a Vercel nem para o navegador. Detalhes na seção 5 |
| Fala (MVP) | Reconhecimento do navegador (`SpeechRecognition`, Chrome e Edge), com consentimento | Confere se a frase foi entendida, sem nota de pronúncia. Nada vai para o servidor do Kotono; fora do Chrome e do Edge, o passo vira gravar e comparar |
| Testes | Vitest 5, Playwright 1.66, Testing Library | Unitários (domínio), integração (RLS) e E2E (fluxos) |
| Hospedagem | Netlify (plano grátis, com uso comercial permitido); ver `docs/DEPLOY.md` | A Cloudflare tem bug aberto com `cacheComponents` + `partialPrefetching` |

Antes de escrever código com qualquer uma delas, consultar a documentação da versão instalada. O Next.js 16 traz a documentação em `node_modules/next/dist/docs/`.

### Alternativas consideradas

| Decisão | Alternativa | Por que não |
| --- | --- | --- |
| Conteúdo versionado no repositório e carregado no banco por seed | CMS no banco com editor | Um editor é caro de fazer; o Git dá versão, revisão e diff de graça |
| — | Conteúdo só em arquivos, sem tabelas | As tentativas e o progresso precisam de chaves estrangeiras para os exercícios, e o briefing pede integridade referencial |
| Supabase | Neon + Auth.js / Clerk | Mais peças para integrar. O Supabase junta auth, RLS e storage |
| FSRS | SM-2 (Anki antigo) | Sem modelo de retrievability, então não daria para medir o domínio |

## 2. Estrutura de pastas

```
/content                     conteúdo pedagógico (dados), versionado
  /ja/unit-01.ts             aulas, itens, exercícios (TypeScript validado por Zod)
  /ko/unit-01.ts
  /shared/                   temas, competências, tags de erro
/src
  /app                       rotas (App Router)
    /(marketing)             landing
    /(auth)                  login, callback
    /(app)                   onboarding, dashboard, path, lesson/[id], review, vocab, writing
  /components
    /ui                      shadcn/ui adaptado ao design system
    /exercises               um componente por tipo de exercício
    /lesson                  blocos de aula
  /modules                   lógica pura, sem React
    /learning                fsrs, facets, mastery, daily-plan, grading
    /exercises               schemas Zod + evaluate() por tipo
    /content                 schemas do conteúdo, loader, validador
    /i18n                    textos de interface (pt-BR primeiro)
  /server                    código só de servidor (import 'server-only')
    /db                      cliente Supabase do servidor, queries
    /actions                 server actions (submitAttempt, completeLesson...)
    /providers               interfaces TTS, STT, LLM, Pronunciation + adaptadores
  /lib                       utilidades
/supabase
  /migrations                migrações SQL versionadas
  seed.ts                    carrega /content no banco (idempotente, por versão)
/tests
  /unit /integration /e2e
/docs
```

## 3. Fluxo de uma resposta

```
Cliente (componente do exercício)
  → server action submitAttempt({ exerciseId, answer, timeMs, hintsUsed, confidence })
      → Zod valida a entrada
      → carrega o exercício do banco (nunca confia no cliente para saber a resposta)
      → evaluate()  → Evaluation
      → grava attempt + error_events
      → para cada faceta-alvo: FSRS review → grava memory_state + review_log
  ← Evaluation (feedback) para a UI
```

As respostas corretas dos exercícios **não vão para o cliente** antes da tentativa. O cliente recebe só o payload de exibição; o gabarito fica no servidor.

## 4. Banco de dados

O conteúdo pedagógico é público para leitura (só usuários autenticados) e só o seed escreve nele. Os dados do aluno ficam em tabelas com RLS `user_id = auth.uid()`.

### Conteúdo (escrita só pelo seed com service role)

| Tabela | Campos principais |
| --- | --- |
| `curriculum_versions` | id, language, version, published_at, notes |
| `languages` | code (`ja`, `ko`), name |
| `levels` | id, language, order, title, can_do, exam_refs |
| `units` | id, level_id, order, title, can_do, theme |
| `lessons` | id, unit_id, order, can_do, prerequisites[], blocks (jsonb), version |
| `learning_items` | id, language, kind, fields (jsonb: escrita, leitura, significado, pitch, formalidade), level, exam_tags[], reviewed_by, reviewed_at |
| `characters` | id, language, char, kind (hiragana, katakana, kanji, jamo), strokes_svg, readings, mnemonic |
| `grammar_points` | id, language, title, structure, explanation (jsonb por locale), common_errors, examples |
| `exercises` | id, lesson_id, type, payload (jsonb), answer_key (jsonb, **nunca exposto ao cliente**), targets (jsonb) |
| `immersion_texts` | (estrutura criada, sem conteúdo no MVP) |

`answer_key` fica numa tabela separada (`exercise_answer_keys`) sem política de SELECT para usuários. Só o servidor lê, com service role.

### Dados do aluno (RLS por `user_id`)

| Tabela | Campos principais |
| --- | --- |
| `profiles` | user_id, display_name, ui_locale, created_at |
| `learning_profiles` | user_id, language, goal, motivations[], daily_minutes, support_language, self_level, placement_result |
| `enrollments` | user_id, language, curriculum_version, started_at |
| `lesson_progress` | user_id, lesson_id, status, current_block, completed_at, mastered_by_test |
| `study_sessions` | id, user_id, started_at, ended_at, kind (lesson, review, practice) |
| `attempts` | id, user_id, session_id, exercise_id, answer (jsonb), correct, score, time_ms, hints_used, confidence, created_at |
| `error_events` | id, user_id, attempt_id, item_id, tag, created_at |
| `memory_states` | user_id, item_id, facet, card (jsonb FSRS), due_at, stability, difficulty, state, PK(user_id, item_id, facet) |
| `review_logs` | id, user_id, item_id, facet, grade, revlog (jsonb), reviewed_at |
| `vocab_saves` | user_id, item_id, source (lesson, conversation), saved_at |
| `conversations`, `conversation_messages` | (estrutura criada para a fase 8, sem uso no MVP) |

**Regras:**
- Todas as tabelas de aluno têm RLS ligada e políticas de select, insert, update e delete com `user_id = (select auth.uid())`.
- Chaves estrangeiras com `on delete cascade` a partir de `auth.users`, para que apagar a conta apague tudo.
- Índices: `memory_states(user_id, due_at)`, `attempts(user_id, created_at)`, `error_events(user_id, tag, created_at)`.
- Migrações SQL versionadas em `supabase/migrations`, nunca alteradas depois de aplicadas.

## 5. Provedores trocáveis

```ts
interface TTSProvider { speak(text: string, lang: 'ja-JP'|'ko-KR', opts): Promise<AudioHandle> }
interface STTProvider { transcribe(audio: Blob, lang): Promise<Transcript> }
interface LLMProvider { chat(messages, opts): AsyncIterable<Chunk> }
interface PronunciationProvider { assess(audio, reference): Promise<Assessment | 'unavailable'> }
```

No MVP:
- **Áudio:**
  - `npm run audio:generate` coleta todos os textos com som do conteúdo (`src/modules/audio/collect.ts`), chama a API REST do Azure com `fetch` (sem SDK) e grava MP3 em `public/audio/{ja|ko}/`.
  - Os textos visíveis na tela usam um hash do texto (`t-….mp3`). Os áudios-pergunta (escolha por áudio e ditado) usam o id do exercício (`x-<id>.mp3`): quando o idioma está completo, o navegador recebe só o endereço, e o texto falado (a resposta) fica no servidor.
  - `content/audio-manifest.json` guarda a impressão de (voz + texto) de cada arquivo e os caracteres gastos por mês. O script regera só o que mudou e para antes de 400 mil caracteres por mês.
  - `src/modules/audio/ready.ts`, gerado pelo script, diz quais idiomas estão completos.
  - O `content:build` informa a cobertura e falha se `ready.ts` estiver desatualizado. Com `AUDIO_STRICT=1`, também falha quando falta qualquer arquivo.
- **Fala:** `useRecognition` (navegador) + `compareSpeech` (`src/modules/speech/compare.ts`, puro), que compara a transcrição com a frase usando a mesma normalização das respostas digitadas.

O tutor de IA e a avaliação de pronúncia não existem no MVP, e a interface não mostra esses recursos. Os provedores de IA rodam só no servidor; as chaves ficam em variáveis de ambiente sem o prefixo `NEXT_PUBLIC_`.

## 6. Segurança e privacidade

- Pacote `server-only` em todo código que usa a service role ou chaves.
- Validação Zod em toda server action e route handler.
- Cabeçalhos: CSP, `X-Content-Type-Options`, `Referrer-Policy`.
- Rate limit nas actions de tentativa (depois do MVP, antes do Beta público).
- Dados pessoais mínimos: e-mail, nome de exibição e preferências. Sem dados sensíveis.
- Gravações de shadowing ficam **só no navegador** no MVP e não são enviadas.
- Exportar e apagar a conta (LGPD/GDPR) fazem parte do MVP.
- Checagem no build: procurar segredos no bundle do cliente.

## 7. i18n

Textos de interface em `src/modules/i18n/pt-BR.ts`, com chaves tipadas. As explicações do conteúdo são `LocalizedText = Partial<Record<Locale, string>>`. O MVP preenche só `pt-BR`. Para o modo comparativo, as explicações podem variar pela língua nativa do aluno (`explanations[locale]`).

## 8. Custos previstos (USD, a confirmar na contratação)

| Fase | Item | Custo |
| --- | --- | --- |
| Desenvolvimento e Alpha | Supabase Free (o projeto pausa após 1 semana sem atividade), Netlify Free (300 créditos por mês), Azure Speech F0 (500 mil caracteres por mês grátis; a unidade 1 inteira usa cerca de 1 mil), Web Speech API | **US$ 0/mês** |
| Beta fechado | Igual, mais um domínio | cerca de US$ 15/ano |
| Lançamento comercial | Netlify (plano grátis enquanto os créditos bastarem; plano pago a cotar), Supabase Pro (a partir de US$ 25/mês) | a partir de US$ 25/mês + hospedagem e uso |
| Com professor de IA | API de LLM paga por uso | A medir no Alpha da fase 8; definir uma cota por usuário antes de cobrar |
| Áudio de qualidade | TTS em nuvem pré-gerado (custo único por frase) ou gravação nativa | Depende do volume; pago uma vez por item, não por aluno |
| Revisão nativa | Professores nativos de japonês e coreano | Maior custo real do conteúdo; orçar antes do Beta |

Nenhum serviço pago é contratado sem sua aprovação.

## 9. Bibliotecas avaliadas na revisão de 2026-12-13

Aceitas quando houver uso real: shadcn/ui (componentes complexos), Lucide (ícones), Motion v15 (arrastar e transições), Vercel AI SDK 7 (fase do tutor), Azure Speech (áudio pré-gerado). Adiadas: 21st.dev (pontual, revisão por componente), Rive (personagens). Descartadas: Magic UI e Aceternity UI (efeitos contrários ao design system). Justificativas: `docs/STRATEGY_REVISION.md` §5.

## 10. Idiomas e trilhas (fase 3.5, 2026-12-13)

- **Idioma da interface na URL:** todas as páginas ficam em `src/app/[locale]/` (`/pt/...`, `/en/...`). O `src/proxy.ts` manda endereços sem idioma para o do cookie `kotono-ui` ou o do navegador, e mantém o cookie igual à URL (Server Actions leem o idioma por ele). Server Components usam `next/root-params`.
- **Textos da interface:** `src/modules/i18n/messages/pt.ts` (fonte) e `en.ts`. O tipo `Messages` obriga as mesmas chaves, e `tests/unit/i18n-messages.test.ts` confere as variáveis e que o inglês não tem português. Componentes de cliente: `useI18n()`; servidor: `getMessages()`.
- **Idioma das explicações:** `profiles.instruction_locale` (pt-BR | en), separado da interface. O conteúdo usa `pickText()` com fallback para pt-BR; a aula avisa quando há fallback; o `content:build` mostra a cobertura do inglês.
- **Trilhas:** `learning_profiles.track` (travel | culture | study), derivada do objetivo no onboarding e trocável em Conta. Um exercício pode ter variantes (`variantOf` + `track`) com os mesmos alvos; a aula e a revisão mostram a variante da trilha. Variantes têm posição 1001+ no banco para não mexer nas outras.
