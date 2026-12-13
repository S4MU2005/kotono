# Revisão estratégica — Kotono (2026-12-13)

Status: **aprovado em 2026-12-13** (com o adendo da seção 11). Nenhum código de produção foi escrito nesta etapa.
Base: todos os documentos de `docs/`, o `CLAUDE.md`, o produto como está (fases 1–3) e o briefing "Product Strategy & UX Design Revision".

## 1. Conclusão

A direção proposta ("viver o idioma em situações reais") é coerente com o que já foi construído e é o diferencial certo. Mas metade dos "sistemas" do briefing **já existe** com outro nome (Learning DNA, Error to Mastery, parte do Social Language Engine), e a outra metade é **cara demais para o MVP** se feita como no briefing (Living World, AI Tutor completo, Mission Exam no formato de prova).

A recomendação é:
1. **Formalizar o que existe.**
2. **Fechar as duas lacunas pedagógicas reais:** a falta de *fala* (passo Speak/Correct) e a falta de *personalização por objetivo* (trilhas).
3. **Deixar a IA para depois da validação**, com limites de custo desde o primeiro dia.

## 2. Identidade

| Item | Decisão | Motivo |
| --- | --- | --- |
| Foco em usar o idioma em situações reais | **Aceitar** | Já é o princípio do PEDAGOGY.md (can-do, roleplay); passa a guiar o produto inteiro |
| Slogan "Don't just study a language. Live it." | **Adaptar** | A interface começa em pt-BR. Proposta: **"Não só estude. Viva o idioma."** Manter a versão em inglês para quando a interface em inglês existir |
| "Não ser um clone do Duolingo com chatbot" | **Aceitar** | Critérios concretos na seção 7: domínio medido, trilhas por objetivo, fala corrigida, gramática explicada |

## 3. Referências competitivas: o que aproveitar

| Referência | Princípio que vale | Já temos? | O que fazer |
| --- | --- | --- | --- |
| Duolingo | Hábito diário, microinterações, progressão visível | Parcial (sequência, carimbo, passaporte) | Manter. **Não** copiar vidas, ligas nem punição |
| Busuu | Estrutura pedagógica, gramática explicada | Sim (blocos de gramática, exemplo antes da regra) | Manter |
| Preply | Personalização e acompanhamento | Parcial (plano diário, pontos fracos) | Trilhas por objetivo (seção 4.1) |
| italki | Naturalidade cultural, conversa real | Parcial (blocos de cultura, registro) | Social Language Engine adaptado (4.4) |
| Praktika | Tutor de IA, simulações | Não | Adiar (4.6) |
| Anki | Revisão espaçada | Sim (FSRS por habilidade) | Manter |
| LingoDeer | Pedagogia própria para línguas asiáticas | Sim (kana, Hangul, 받침, partículas) | Manter; aprofundar comparação coreano ↔ japonês depois |
| Renshuu | Profundidade de exercícios | Parcial (12 tipos) | Mais produção e compreensão longa nas unidades novas |
| Speak | Produção oral | **Não** | **Lacuna principal**: passo Speak (4.8) |
| Language Reactor | Compreensão audiovisual | Não | Adiar: exige conteúdo licenciado (Immersion Mode) |

## 4. Sistemas centrais: decisão por proposta

| Sistema | Decisão | Resumo |
| --- | --- | --- |
| Adaptive Weekly Topics | **Adaptar** | Temas semanais fixos em espiral (já no currículo) + **variantes por trilha**; sem gerar currículo dinamicamente |
| Learning DNA | **Adaptar** | Já existe nos dados; vira um modelo documentado e uma tela de transparência, não um sistema novo |
| Error to Mastery | **Aceitar** | 70% pronto; falta o mini-exercício por tag e a jornada visível "erro → dominado" |
| Social Language Engine | **Adaptar** | Metadados de registro + exercícios de "qual forma usar aqui"; sem IA |
| Mission Exam | **Adaptar e dividir** | "Missões" práticas no fim da unidade (MVP); "Modo Exame" JLPT/TOPIK depois |
| AI Tutor | **Adiar** | Após o Alpha, com cotas e memória ligada ao Learning DNA |
| Living World | **Adaptar e adiar** | MVP: cenas roteirizadas dentro das Missões; IA e personagens (Rive) depois |

### 4.1 Adaptive Weekly Topics → temas em espiral + trilhas por objetivo

- **Questionamento:** um tópico "adaptativo" por semana, escolhido por algoritmo, fragmenta a progressão gramatical. O aluno pode ficar sem pré-requisitos, e o conteúdo vira impossível de revisar por nativos.
- **Proposta:**
  - O tronco comum continua com a escrita, a gramática e os temas em espiral do currículo.
  - Cada aula ganha **variantes por trilha** nos exercícios, nos diálogos e nos roleplays.
  - A trilha vem do objetivo escolhido no onboarding.
  - O "tópico da semana" é o tema da unidade atual, apresentado no contexto da trilha.
- **Trilhas do MVP (3 por idioma):** **Viagem**, **Cultura e amizades** (anime, K-drama, conversa casual) e **Estudos e exames** (registro formal e vocabulário de prova). Trabalho e Morar fora ficam para depois do Beta, conforme a escolha real dos alunos no onboarding.
- **Técnica:**
  - Cada exercício pode ter `variants: { travel?, culture?, study? }` com o mesmo alvo (item e habilidade). O motor escolhe a variante da trilha e cai na genérica quando ela não existe.
  - O FSRS não muda, porque mede item e habilidade, não a frase.
  - O `content:build` valida que cada variante treina o mesmo alvo.
- **Custo:** o conteúdo multiplica. Meta de 40% dos exercícios com variantes, não 100%.

### 4.2 Learning DNA → "O que o Kotono sabe sobre você"

- **Questionamento:** criar um "DNA" como sistema separado duplicaria dados que já temos: o perfil, a memória FSRS por habilidade, os erros, as tentativas e as competências.
- **Proposta:**
  - Documentar o modelo do aluno (seção 9 do LEARNING_ENGINE.md).
  - Criar uma **tela de transparência**, com o objetivo, a trilha, o tempo, o que você domina, os erros recorrentes e os dados guardados, e com botões de exportar e apagar.
  - Ajuda na confiança e na LGPD.
  - É também a fonte de contexto do futuro tutor de IA.
- **MVP:** sim, só a tela (os dados já existem).

### 4.3 Error to Mastery → manter e completar

- **Já existe:** tags de erro → pontos fracos (3 ou mais em 7 dias) → prática focada → reagendamento no FSRS.
- **Falta (MVP):**
  1. Mini-exercício gerado a partir da tag, com explicação do contraste (ex.: は × わ).
  2. Mostrar a jornada: "você errou は 4 vezes na semana passada → agora acerta há 3 revisões".
  3. Critério de "erro superado": 3 revisões espaçadas certas.

### 4.4 Social Language Engine → registro como dado e como exercício

- **Valor real:** em japonês e coreano, a formalidade é gramática, não estilo. Errar o registro é o erro mais "estrangeiro" que existe. É um diferencial forte.
- **Questionamento:** um "engine" que julga naturalidade livremente exige IA e pode inventar regras, o que o CLAUDE.md proíbe.
- **Proposta:**
  - Os itens e os exemplos já têm `register`.
  - Acrescentar a cada fala dos diálogos e dos roleplays **quem fala com quem** (idade, intimidade, situação).
  - Novo tipo de exercício **"Qual forma usar?"**: a mesma frase em 2 ou 3 registros, com explicação do contexto.
  - O feedback "correto, mas formal ou informal demais aqui" (que já existe como `unnatural`) passa a citar o contexto.
- **MVP:** sim, no nível básico: です/ます × forma simples e 해요체 × 반말 × 합쇼체 por reconhecimento. Keigo e 존댓말 completos entram no nível 4.

### 4.5 Mission Exam → "Missões" (MVP) e "Modo Exame" (depois)

- **Questionamento:** o nome mistura duas coisas diferentes.
  - **Missão** é uma tarefa can-do: "peça um café e pergunte o preço".
  - **Exame** é treinar o formato do JLPT ou do TOPIK.
- **Missão (MVP):**
  - Substitui a "avaliação da unidade" atual.
  - É uma cena roteirizada com objetivo, em que você escuta, escolhe falas, escreve e fala.
  - A nota é por competência.
  - Passa quem tiver 70% ou mais em cada competência avaliada.
  - Ganha o carimbo especial da unidade no passaporte.
  - Não bloqueia o avanço (segue o PRD), mas aparece como pendente.
- **Modo Exame (depois do MVP):**
  - Questões **próprias** no formato de cada seção do JLPT e do TOPIK, com simulado cronometrado e mapa de cobertura.
  - Precisa de volume de conteúdo (pelo menos todo o N5 e o TOPIK I).
  - Questões oficiais têm direitos autorais e não podem ser copiadas.
  - Não tratar aprovação como fluência.

### 4.6 AI Tutor → adiar, mas especificar agora

- **Por que adiar:** custo por uso, risco de inventar regras e você já decidiu deixar para depois. O tutor só vale com o Learning DNA e as trilhas prontos, porque é daí que ele tira o contexto.
- **Especificação para quando entrar:**
  - Vercel AI SDK com Claude.
  - Modos: correção de texto, depois professor de gramática, depois roleplay, depois conversa livre.
  - Conversa limitada ao vocabulário que o aluno conhece, mais cerca de 5% de itens novos.
  - Cita o tópico de gramática do Grammar Lab.
  - Diz "não tenho certeza" quando não souber.
  - Cota diária por plano e custo medido por usuário.
  - Conjunto fixo de testes de qualidade a cada troca de modelo ou de prompt.

### 4.7 Living World → cenas roteirizadas primeiro

- **Questionamento:** um mundo simulado com personagens e IA é o item mais caro do briefing (arte, animação, IA, conteúdo) e o mais fácil de virar "demo bonita que não ensina".
- **Proposta:**
  - **MVP:** as Missões são cenas roteirizadas (estação, café, sala de aula) com ilustração estática e falas ramificadas. Os roleplays atuais já são a base.
  - **Depois:** o tutor de IA interpreta o personagem dentro da cena, com o mesmo cenário e objetivos.
  - **Muito depois:** personagens animados com Rive, quando houver orçamento de arte.

### 4.8 Ciclo pedagógico Discover → Master

| Passo | Onde está hoje | Lacuna | Proposta para o MVP |
| --- | --- | --- | --- |
| Discover | Apresentação de caracteres e palavras, diálogo | — | Manter |
| Understand | Gramática (exemplo antes da regra), cultura | — | Manter |
| Practice | 12 tipos de exercício no ritmo "aprender fazendo" | Muita escolha múltipla | Mais produção nas unidades novas |
| **Speak** | Shadowing só grava | **Não há correção** | Reconhecimento de fala do navegador (Chrome/Edge) |
| **Correct** | Feedback explicado no texto | Fala sem correção | Separar **erro de reconhecimento** de **erro linguístico** |
| Remember | FSRS por habilidade | — | Manter |
| Master | Domínio = probabilidade de lembrar após revisão espaçada | Sem critério de "aula dominada" | Critério explícito (seção 7) |

**Como corrigir a fala sem mentir:**
- O reconhecimento do navegador transcreve o que você falou, e o texto é comparado com a frase esperada usando a mesma correção dos exercícios digitados.
- Se a transcrição bate: "entendi: 学生です ✓".
- Se não bate, o Kotono **não** diz "você pronunciou errado". Ele mostra o que o reconhecimento entendeu e diz: "o reconhecimento entendeu X; tente de novo mais devagar ou ouça o modelo".
- Isso mede se a fala é **compreensível**, não o sotaque. Nota de pronúncia só com um serviço próprio, que é pago e fica para depois.
- Funciona no Chrome e no Edge. Em outros navegadores, o passo vira "gravar e comparar".
- **Privacidade:** o áudio vai para o serviço de voz do navegador (Google ou Microsoft). Por isso o Kotono pede consentimento na primeira vez e não guarda gravações no servidor.

## 5. Recursos técnicos

| Recurso | Decisão | Justificativa |
| --- | --- | --- |
| Next.js 16, TypeScript, Tailwind 4 | **Manter** | Base atual, testada |
| shadcn/ui | **Aceitar (gradual)** | Já estava previsto e não foi instalado. Usar para componentes complexos (Dialog, Sheet, Tabs, Tooltip, Toast, Select) com os tokens atuais. Sem reescrever os componentes que já funcionam |
| 21st.dev | **Adiar (pontual)** | É uma coleção para copiar, não um pacote. Cada componente copiado precisa de revisão de licença, estilo e acessibilidade |
| Magic UI, Aceternity UI | **Descartar** | Efeitos de brilho, gradiente e partículas contradizem o design system ("sem gradientes decorativos") e o objetivo de não parecer genérico. Também pesam no desempenho em celular. Se um componente específico fizer falta, avaliar caso a caso |
| Motion (`motion`, v15, compatível com React 19) | **Aceitar quando necessário** | O CSS atual cobre o carimbo e o painel. Motion entra junto com o primeiro caso real que o CSS não cobre bem: arrastar no "organizar palavras" e transições entre passos |
| Rive (`@rive-app/react-canvas`) | **Adiar** | Só faz sentido com personagens do Living World e orçamento de arte |
| Lucide Icons (`lucide-react`) | **Aceitar** | Troca os símbolos de texto (✕, ▶) por ícones consistentes e acessíveis. Custo baixo |
| Supabase | **Manter** | Auth, RLS e Postgres já testados. Atenção: o plano grátis pausa sem uso |
| Vercel AI SDK (`ai` 7) | **Aceitar na fase do tutor** | Compatível com Zod 4. Usar com o AI Gateway (troca de modelo sem mudar código) e cotas no banco |
| ts-fsrs | **Manter** | — |
| Playwright | **Manter + ampliar** | **Lacuna real**: não há testes ponta a ponta **com login**. Precisa de uma conta de teste criada pelo servidor (exige `SUPABASE_SECRET_KEY` ou um projeto Supabase separado para testes). Depois: capturas visuais das telas-chave |
| Azure Speech (TTS) | **Aceitar (já decidido)** | Áudio pré-gerado; mesma voz em qualquer navegador |

Regra: nenhuma dependência entra sem um uso real no mesmo trabalho.

## 6. Escopo de MVP revisado

**Já pronto:** fundação, motores, unidade 1 dos dois idiomas, identidade, onboarding, painel, revisão, vocabulário, escrita, temas e preferências.

**Entra no MVP (para o Alpha valer 2 a 4 semanas de estudo):**
1. **Áudio pré-gerado** (Azure) para todo o conteúdo.
2. **Passo Speak** com reconhecimento do navegador, separando erro de reconhecimento de erro linguístico.
3. **Trilhas** (Viagem, Cultura e amizades, Estudos e exames) com variantes em pelo menos 40% dos exercícios das unidades 1 e 2.
4. **Unidade 2** dos dois idiomas (japonês: katakana e comida; coreano: coisas, lugares e números). Com uma unidade só, o Alpha acaba em poucos dias.
5. **Missões** no fim de cada unidade, substituindo a avaliação.
6. **Registro**: exercícios "Qual forma usar?" e contexto nos diálogos.
7. **Error to Mastery** completo (mini-exercício por tag e jornada visível).
8. **"O que o Kotono sabe sobre você"** (tela do Learning DNA, com exportar e apagar).
9. **Testes ponta a ponta com login**, cobrindo o fluxo completo.
10. Lucide e shadcn para os componentes que o MVP usar.

**Fora do MVP:** tutor de IA, Living World com IA, Modo Exame, Rive, interface em outros idiomas, pagamentos, Immersion Mode, nota de pronúncia, trilhas Trabalho e Morar fora.

## 7. Critérios de aceitação mensuráveis

| Área | Critério |
| --- | --- |
| Domínio | Uma aula só fica "dominada" quando todas as facetas que ela treina estão "conhecidas" (pelo menos 1 revisão espaçada certa). XP não conta. Testado no motor |
| Missão | Aprovação = pelo menos 70% em cada competência avaliada. Os itens errados entram no FSRS. Teste de unidade com cenários de aprovação e reprovação |
| Trilhas | Pelo menos 40% dos exercícios das unidades 1 e 2 com variantes nas 3 trilhas. Trocar de trilha muda os exercícios mostrados (E2E). Cada variante treina o mesmo item e habilidade (validação do conteúdo) |
| Speak | No Chrome e no Edge, a frase modelo lida pela própria voz do curso é reconhecida em pelo menos 80% dos casos (teste manual com lista fixa). Fora deles, o passo vira gravação sem nota e a tela explica. Nenhuma gravação é enviada ao servidor do Kotono |
| Correção de fala | Quando a transcrição não bate, a mensagem nunca afirma erro de pronúncia: mostra o que foi entendido (teste de componente) |
| Áudio | 100% dos textos de áudio do conteúdo têm arquivo gerado. O build acusa quando falta. Toca no Opera, no Edge e no Chrome |
| Registro | Pelo menos 1 exercício "Qual forma usar?" por aula com diálogo, a partir da unidade 2 |
| Error to Mastery | Tag com 3 erros em 7 dias gera prática em até 1 dia. "Superado" após 3 revisões certas. Visível no painel |
| Qualidade | Lighthouse no celular: acessibilidade de 95 ou mais e desempenho de 85 ou mais em aula e painel, **com login**. Axe sem violações sérias nas telas do MVP. Navegação completa por teclado |
| Fluxo completo | E2E com login: onboarding → aula → missão → revisão → painel, nos dois idiomas, no desktop e no celular |
| Custo | No MVP, nenhuma API paga por uso; o Azure fica no nível gratuito, com o total de caracteres medido no script de geração |
| Alpha | 2 a 4 semanas de estudo diário do fundador, com retenção medida nas revisões entre 85% e 95% (retenção-alvo de 90%) |

## 8. Mapa de navegação

```
Público:   Início ── Entrar (link mágico)
                        │
Primeiro acesso:   Onboarding (idioma → objetivo/trilha → motivações → tempo → nível → teste opcional)
                        │
App:  ┌── Hoje (plano do dia, sequência, passaporte, competências, pontos fracos)
      ├── Trilha (unidades → aulas → Missão; trilha ativa visível)
      ├── Revisão (vencidas | pontos fracos)
      ├── Vocabulário
      ├── Escrita
      └── Você (o que o Kotono sabe · preferências: tema, som, romanização, idioma, trilha · dados: exportar, apagar)

Telas de foco (sem menu): Aula · Missão · Revisão
Depois do MVP: Tutor · Exame · Mundo
```

**Telas prioritárias, em ordem:**
1. Aula, com o passo Speak.
2. Missão.
3. Hoje.
4. Trilha, com a trilha ativa.
5. Você.

## 9. Riscos e custos operacionais

| Risco | Impacto | Mitigação |
| --- | --- | --- |
| Volume de conteúdo (trilhas × 2 idiomas × revisão nativa) | **Alto**: é o maior custo real | Meta de 40% com variantes; 3 trilhas; revisão nativa orçada antes do Beta |
| Conteúdo não revisado por nativos | Alto | Marcação `reviewedBy` e revisão obrigatória antes do Beta |
| Reconhecimento de fala varia por navegador e envia áudio a terceiros | Médio | Consentimento explícito; nunca afirmar erro de pronúncia; alternativa de gravação |
| Custo de IA (tutor) | Alto quando entrar | Fora do MVP; cotas e medição desde o início |
| Azure exige conta com cartão | Baixo | Nível gratuito; o volume é medido |
| Sem E2E com login | Médio | Conta de teste do servidor (precisa da chave secreta ou de um projeto de testes) |
| Supabase grátis pausa e Vercel Hobby não permite uso comercial | Médio | Planos pagos antes do Beta público (cerca de US$ 45/mês) |
| Bibliotecas de efeitos "da moda" | Médio: aparência genérica e peso | Descartadas ou adiadas (seção 5) |

## 10. Plano de implementação por fases

| Fase | Entrega | Gate |
| --- | --- | --- |
| **3.5 Fundação da revisão** | Modelo de conteúdo com `variants` por trilha e campo de trilha no perfil; Lucide e shadcn nos componentes tocados; infraestrutura de E2E com login | Conteúdo atual migrado sem mudança visível; E2E com login verde |
| **4 Fala e áudio** | Áudio Azure pré-gerado; passo Speak; exercícios de registro | Critérios Speak, Áudio e Registro |
| **5 Conteúdo e missões** | Unidade 2 dos dois idiomas com 3 trilhas; Missões nas unidades 1 e 2; Error to Mastery completo; tela "Você" | Critérios Trilhas, Missão e Error to Mastery |
| **6 Alpha pessoal** | 2 a 4 semanas de uso, telemetria e ajustes | Critério Alpha |
| **7 Tutor e mundo** | Tutor de IA (correção, gramática, roleplay) com cotas; cenas das Missões com o tutor | Testes de qualidade da IA; custo por usuário medido |
| **8 Exame e Beta** | Modo Exame N5 e TOPIK I; revisão nativa; planos pagos; Beta fechado | Métricas da PRODUCT_STRATEGY.md |
| **9 Lançamento** | Pagamentos, SEO, interface em inglês | — |

Cada fase começa com um plano próprio e termina com a sua aprovação.

## 11. Adendo: mercados e idiomas-base (pesquisa recebida em 2026-12-13)

Fonte: `docs/research/2026-12-mercados-e-idiomas-base.pdf`, gerada com outra ferramenta de IA. Os números que eu já tinha conferido batem: Japan Foundation 2024 (4.000.750 alunos; Coreia 555.396; Brasil 26.708) e TOPIK 2025 (566.665 inscrições). Os demais (King Sejong 239.020, Duolingo 40,43 mi, pesquisa Hallyu 2026) não foram conferidos por mim e ficam como "não verificados".

**Status: aprovado pelo dono do produto em 2026-12-13, junto com a revisão.**

### 11.1 O que muda

| Tema | Antes | Agora |
| --- | --- | --- |
| Idiomas do MVP | Só pt-BR; inglês "na expansão" | **pt-BR + inglês**, em interface e explicações. Quatro combinações completas: pt-BR→ja, pt-BR→ko, en→ja, en→ko |
| Modelo de idioma | Um só `ui_locale` | Três configurações separadas: **`ui_locale`** (menus, botões, e-mails, checkout), **`instruction_locale`** (explicações, feedback, traduções) e **idioma-alvo** (ja/ko). Permite, por exemplo, interface em indonésio com explicações em inglês |
| Ordem de expansão | Indefinida | Interface: es + id → vi + zh-TW + th → fr/de. Explicações só depois de a interface provar conversão. Cursos cruzados (ko→ja, ja→ko) como **cursos próprios**, não tradução. zh-CN/China continental como projeto separado |
| Validação | Métricas de retenção | Funil: cadastro → 1ª aula → 2ª sessão → retorno em 7 dias → unidade concluída → checkout → assinatura → retenção paga. Nova língua só quando supera o inglês no funil |
| Preço | US$ 8–12 com preço regional | Preço por poder de compra e concorrência, testado por mercado (não conversão de câmbio) |
| Trilhas | Viagem, Cultura e amizades, Estudos e exames | Mantidas. A pesquisa mostra cultura pop como motivo nº 1 (61,3%) e migração para objetivos concretos: "Cultura e amizades" vira a trilha padrão para quem não escolhe objetivo, e o produto oferece trocar de trilha quando o objetivo muda |

### 11.2 Questionamentos e cuidados

- **O conteúdo em inglês dobra o trabalho de explicações.** A interface é barata; o conteúdo pedagógico não. Proposta: escrever cada explicação nova nos dois idiomas desde o início (unidade 2 em diante) e traduzir a unidade 1. Revisar o inglês pedagogicamente; a revisão nativa de japonês e coreano continua obrigatória e vale para as duas versões.
- **Nada de tradução automática publicada sem revisão.** Isso já estava nas regras e a pesquisa reforça.
- **Tutor de IA e países suportados.** A pesquisa cita a OpenAI, mas o tutor do Kotono usará o Claude. Os países em que a API do Claude está disponível precisam ser conferidos antes de abrir cada mercado; a China continental fica fora do plano de qualquer forma.
- **Pagamentos.** A pesquisa indica que a Stripe permite a uma empresa brasileira vender internacionalmente; a conferir na fase de lançamento, junto com a abertura de empresa.

### 11.3 Impacto no plano (substitui a seção 10 onde houver conflito)

- **Fase 3.5** ganha a **internacionalização**: textos da interface extraídos para arquivos de idioma (pt-BR e en); `ui_locale` e `instruction_locale` no perfil (migração); escolha de idiomas no onboarding; conteúdo com fallback (se não houver `en`, mostra `pt-BR` e avisa); o `content:build` informa a cobertura de cada idioma.
- **Fase 5** escreve a unidade 2 em pt-BR e en e traduz a unidade 1 para o inglês.
- **Critério novo:** 100% dos textos de interface nos dois idiomas (teste automático falha se faltar chave); 100% das explicações das unidades 1 e 2 em pt-BR e en antes do Beta; lançamento com as quatro combinações completas.
- **Risco novo:** o volume de conteúdo cresce cerca de 1,6× (as explicações dobram; os exercícios na língua-alvo não). Mitigação: escrever os dois idiomas juntos e usar a cobertura do `content:build` como meta visível.
