# Fase 4 — Fala e áudio: plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** áudio igual em qualquer navegador (pré-gerado), passo Speak que confere se a fala foi entendida sem inventar erro de pronúncia, e o exercício "Qual forma usar?" de registro.

**Spec:** `docs/STRATEGY_REVISION.md` §4.4, §4.8, §5, §7 (critérios Speak, Áudio e Registro) e §10.

## Decisões de arquitetura

- **Áudio pré-gerado, provedor trocável.**
  - A interface `TtsProvider` tem uma implementação Azure, que chama a API REST com `fetch` e não precisa de SDK nem de dependência nova.
  - Vozes neurais: `ja-JP-NanamiNeural` e `ko-KR-SunHiNeural`.
  - O script `npm run audio:generate` roda na máquina do dono e nunca no navegador nem no build da Vercel. A chave fica em `.env.local` (`AZURE_SPEECH_KEY`, `AZURE_SPEECH_REGION`).
- **Arquivos com nome opaco.**
  - O caminho é `public/audio/{ja|ko}/{id}.mp3`, onde o id vem do conteúdo (ex.: `ja-u01-l03-ex05`) e não do texto.
  - Com isso, o `audio_to_text` e o `dictation` passam a mandar ao cliente só o endereço do áudio, e a exceção documentada (texto falado no payload) deixa de existir.
- **Manifesto (`content/audio-manifest.json`).**
  - Guarda id → hash de (texto + voz + velocidade) e não guarda texto.
  - Texto mudou: o hash não bate, e o script regera só aquele arquivo.
  - O script soma os caracteres e para antes de passar de 400 mil por mês, abaixo dos 500 mil do nível gratuito F0.
- **Build.**
  - O `content:build` informa a cobertura do áudio.
  - Com `AUDIO_STRICT=1` (ligado depois da primeira geração completa), falta de arquivo vira erro, como pede o critério "100% com arquivo".
- **Fallback.** Sem arquivo, toca a voz do navegador como hoje. Isso vale só enquanto a geração não roda.
- **Speak.**
  - O hook `useRecognition` usa `SpeechRecognition`/`webkitSpeechRecognition` com `ja-JP` ou `ko-KR`.
  - A comparação fica em `src/modules/speech/compare.ts` (TypeScript puro, com testes) e reaproveita a normalização das respostas digitadas: kana/hangul, pontuação e espaços.
  - Os resultados possíveis são três:
    - entendido;
    - entendido diferente, mostrando o que o reconhecimento ouviu e sugerindo ouvir o modelo e falar mais devagar;
    - reconhecimento indisponível ou com erro, quando o passo vira gravar e comparar.
  - Nenhuma mensagem diz "você pronunciou errado".
  - Antes do primeiro uso, o aluno dá consentimento, porque o áudio vai para o serviço de voz do navegador. A escolha fica guardada no aparelho.
  - Nada vai para o servidor do Kotono. A fala não entra no FSRS: a pronúncia continua "não medida" (LEARNING_ENGINE.md).
- **Registro.**
  - O novo tipo `register_choice` traz o contexto (quem fala, com quem, situação) e 2 ou 3 versões da mesma frase.
  - O gabarito tem explicação por opção, e a correção roda no servidor.
  - Alvo de FSRS: a habilidade de gramática do registro.
  - Na unidade 1, entra um exercício por aula com diálogo (`reviewedBy: null`).

## Tasks

1. "Menos de 1 min" no lugar de "0 min de prática" (pt/en).
2. `compare.ts` com testes. Hook `useRecognition`. Passo Speak no bloco de shadowing, com consentimento e fallback de gravação. Testes de componente para as mensagens, incluindo a que nunca afirma erro de pronúncia.
3. Exercício `register_choice`: schema, `evaluate`, UI, conteúdo ja/ko, validador, `lean.sql` regerado e aplicado no Supabase.
4. Pipeline de áudio:
   - coleta dos textos (itens, exemplos, diálogos, shadowing, roleplay, `audio_to_text`, `dictation`);
   - `TtsProvider` Azure, script de geração, manifesto e relatório de caracteres;
   - `AudioButton` tocando o arquivo, com "Devagar" a 0,75x;
   - payloads sem texto quando há arquivo, e checagem no build.
5. **Adiado pelo dono em 2026-12-15** (segue com a voz do navegador; o critério "100% com arquivo" fica pendente). **Depende do dono:** conta Azure e recurso Speech F0 (gratuito; a Microsoft pede cartão no cadastro). Chave colada pelo dono no `.env.local`. Depois: gerar o áudio, conferir no Opera, no Edge e no Chrome, e ligar `AUDIO_STRICT=1`.
6. Lint, typecheck, Vitest, E2E (aula com o passo Speak em fallback), documentação (ARCHITECTURE, LEARNING_ENGINE, CLAUDE.md), commit e push.
