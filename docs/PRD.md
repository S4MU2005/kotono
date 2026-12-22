# PRD — Kotono MVP

Status: rascunho para aprovação · Data: 2026-12-12

## 1. Problema

Quem começa japonês ou coreano do zero precisa juntar várias ferramentas, aprende gramática sem entender o porquê e abandona na passagem para o intermediário. Ver [MARKET_RESEARCH.md](MARKET_RESEARCH.md).

## 2. Objetivo do MVP

Provar que o ciclo completo de aprendizagem do Kotono funciona e ensina: aprender, praticar, revisar no momento certo e ver o progresso real. O MVP cobre **uma unidade inicial completa de japonês e uma de coreano**, com a interface em português.

O MVP **não** promete um currículo do zero à fluência. A trilha mostra os níveis futuros como "em preparação", sem conteúdo falso.

## 3. Usuários do MVP

- **Primário:** o fundador, no Alpha, aprendendo japonês.
- **Secundário:** de 5 a 20 lusófonos iniciantes absolutos em japonês ou coreano, no Beta fechado.

## 4. Escopo

### Dentro

| # | Funcionalidade | Comportamento mínimo |
| --- | --- | --- |
| 1 | Conta | Cadastro e login por e-mail (link mágico ou senha) via Supabase Auth; sair; apagar a conta |
| 2 | Onboarding | Idioma desejado, nível atual autodeclarado, objetivo, motivação, minutos por dia e idioma de apoio (só português no MVP). Gera um plano diário (aulas novas + revisões dentro do tempo escolhido) |
| 3 | Nivelamento opcional | Teste curto de escrita (reconhecer kana ou Hangul). Se o aluno acertar, pode pular as aulas de escrita da unidade 1 |
| 4 | Dashboard | Plano de hoje, próxima aula, revisões pendentes, minutos estudados na semana, domínio por habilidade e até 3 pontos fracos com recomendação |
| 5 | Learning Path | Níveis → unidades → aulas, com objetivos can-do e pré-requisitos. Aulas liberam por pré-requisito ou por teste de domínio ("já sei isto") |
| 6 | Motor de aulas | Executa uma aula definida em dados: blocos de objetivo, revisão, apresentação, diálogo, explicação, exercícios, escuta, produção, roleplay roteirizado e resumo |
| 7 | Motor de exercícios | 12 tipos no MVP (ver [LEARNING_ENGINE.md](LEARNING_ENGINE.md)), com feedback explicado e respostas alternativas aceitas |
| 8 | Curso de japonês, unidade 1 | Ver [JAPANESE_CURRICULUM.md](JAPANESE_CURRICULUM.md) |
| 9 | Curso de coreano, unidade 1 | Ver [KOREAN_CURRICULUM.md](KOREAN_CURRICULUM.md) |
| 10 | Progresso | Toda tentativa, erro e conclusão é salva no banco, e o domínio é calculado por habilidade |
| 11 | Memory Lab básico | Fila de revisão com FSRS por item e habilidade; revisões misturadas (interleaving); nota automática a partir de acerto, tempo e dica; confiança opcional |
| 12 | Vocabulary Lab básico | Lista das palavras vistas, com leitura, significado, exemplo, áudio, formalidade, histórico e próxima revisão |
| 13 | Writing Lab básico | Tabelas de kana e Hangul, com animação da ordem dos traços e exercícios de reconhecimento |
| 14 | Áudio | Voz sintetizada do navegador (Web Speech API), identificada como tal, com controle de velocidade e repetir |
| 15 | Design responsivo | Mobile-first, modo claro e escuro, acessibilidade AA |
| 16 | Testes | Unitários (motor, FSRS e correção de respostas), integração (RLS) e ponta a ponta (fluxo do aluno) |

### Fora (fica para depois, com aviso claro na interface quando for visível)

Professor de IA, conversa livre, voz por reconhecimento de fala, avaliação de pronúncia, Listening Studio completo, Immersion Mode, Grammar Lab completo (no MVP, só os tópicos da unidade 1), trilhas JLPT e TOPIK, pagamentos, app mobile nativo, interfaces em inglês, coreano e japonês, e escrita manual com correção de traço.

Regra: um recurso fora do MVP **não aparece como botão clicável**. Pode aparecer no máximo como texto "em breve" no roadmap público.

## 5. Histórias de usuário e critérios de aceitação

**HU1. Começar do zero.** Como iniciante, crio a conta, escolho japonês, digo que tenho 15 minutos por dia e caio na primeira aula em menos de 2 minutos.
- O onboarding tem no máximo 6 passos e cada passo pode ser pulado, exceto o idioma.
- O plano diário respeita o tempo escolhido (com tolerância de 20%).

**HU2. Fazer uma aula.** Faço uma aula e entendo por que errei.
- Todo exercício avaliado mostra o correto ou incorreto e uma explicação.
- As respostas alternativas válidas cadastradas são aceitas.
- Fechar a aula no meio e voltar retoma do mesmo bloco.

**HU3. Revisar.** No dia seguinte, o dashboard mostra revisões pendentes e eu as faço.
- Os itens vistos ganham estado FSRS por habilidade.
- Cada revisão atualiza a data da próxima revisão e o histórico.
- A sessão de revisão mistura itens de aulas diferentes.

**HU4. Ver progresso real.** Vejo meu domínio de leitura, escuta, vocabulário e gramática separadamente, além dos meus pontos fracos.
- O domínio vem das tentativas, nunca do XP.
- Os pontos fracos apontam itens ou tópicos concretos com um botão "praticar agora" que funciona.

**HU5. Pular o que já sei.** Já leio hiragana, faço o teste de domínio e as aulas de escrita ficam marcadas como dominadas.

**HU6. Meus dados.** Apago a minha conta e todos os meus dados pessoais são removidos.

## 6. Critérios de aceitação do MVP (o MVP está pronto quando)

1. Um usuário novo completa a unidade 1 de japonês **e** a de coreano de ponta a ponta, no celular e no desktop, sem erro de console.
2. Todos os 12 tipos de exercício do MVP funcionam com teclado e toque e explicam a resposta.
3. O FSRS agenda as revisões, e um teste com relógio simulado mostra itens vencendo e sendo reagendados corretamente.
4. O progresso persiste entre sessões e dispositivos.
5. As políticas RLS impedem que um usuário leia ou escreva dados de outro (teste automatizado).
6. Todo o conteúdo da unidade 1 passa no validador de schema (Zod) e na checagem de integridade (IDs, áudio e respostas).
7. Há cobertura de testes unitários de pelo menos 80% em `src/modules/learning` e testes E2E verdes no fluxo principal.
8. Lighthouse mobile: acessibilidade 95 ou mais e desempenho 85 ou mais na home e numa aula.
9. Nenhuma chave secreta no bundle do cliente (verificado no build).
10. Nenhum botão sem comportamento na área do MVP.
11. O conteúdo foi revisado por pelo menos 1 falante nativo de cada idioma **antes do Beta**. No Alpha, o conteúdo pode estar marcado como "não revisado".

## 7. Dependências e premissas

- Projeto Supabase gratuito para desenvolvimento.
- Hospedagem na Netlify (decisão de 2026-12-22, ver `docs/DEPLOY.md`), que permite uso comercial no plano grátis. Antes do Beta público, conferir se os créditos bastam.
- A voz do navegador varia por sistema. O Windows e o Android costumam ter vozes ja-JP e ko-KR; se não houver voz, a interface avisa e mostra só o texto.

## 8. Perguntas em aberto

1. O nome **Kotono** é o definitivo? A pasta se chama `arigato`. Verificar o domínio e a marca antes do Beta.
2. Quem fará a revisão nativa do conteúdo, e com que orçamento?
3. Qual a idade mínima dos usuários no Beta?

## 9. Escopo revisado (proposta de 2026-12-13, pendente de aprovação)

A revisão estratégica (`docs/STRATEGY_REVISION.md`) propõe ampliar o MVP para o Alpha valer 2 a 4 semanas: áudio pré-gerado, passo Speak (reconhecimento de fala do navegador, sem nota de pronúncia), trilhas por objetivo (Viagem, Cultura e amizades, Estudos e exames), unidade 2 dos dois idiomas, Missões no lugar da avaliação de unidade, exercícios de registro, Error to Mastery completo, tela "O que o Kotono sabe sobre você" e E2E com login. Critérios de aceitação mensuráveis: seção 7 daquele documento. Aprovado em 2026-12-13, com o adendo de mercados: o MVP inclui inglês e português em interface e explicações (`docs/STRATEGY_REVISION.md` §11).
