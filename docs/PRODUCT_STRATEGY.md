# Estratégia de produto — Kotono

## 1. Posicionamento

**Kotono é um caminho único, do zero à conversa, para japonês e coreano. Junta escrita, vocabulário, gramática, escuta e fala num só sistema de revisão e é ensinado a partir da língua do aluno.**

Frase para o aluno: "Pare de montar seu próprio currículo com cinco apps."

## 2. Diferenciais

| Diferencial | Contra quem | Por que importa |
| --- | --- | --- |
| Itens de aprendizagem integrados: o kanji ou o Hangul, a palavra, a frase e a fala ficam no mesmo SRS | WaniKani, Bunpro e Anki separados | Acaba com a fragmentação (dor 4) |
| Gramática com o porquê, contrastes e erros comuns | Duolingo | Dor 3 |
| Domínio medido por habilidade (ler, ouvir, falar, escrever), não por XP | Apps gamificados | Mostra progresso real e sustenta a motivação por competência (dor 8) |
| Metas "can-do": cada unidade termina numa tarefa real ("pedir comida num restaurante") | Cursos de tradução | O aluno vê o que já consegue fazer |
| Ponte para o intermediário planejada desde o início: leitura graduada e imersão | Todos | Dor 1, o maior ponto de abandono |
| Explicações por língua nativa, incluindo o modo comparativo coreano ↔ japonês | Apps traduzidos do inglês | Vantagem pedagógica real para coreanos |
| Professor de IA que conhece o histórico do aluno (fase posterior) | Praktika, Speak | Conversa limitada ao que o aluno já estudou, com correção explicada |

## 3. Funcionalidades: o que cortar, adiar e acrescentar

### Desnecessárias ou prematuras no MVP

- **Quatro idiomas de interface.** Começar em português e preparar o i18n desde o início, sem traduzir.
- **Trilhas de JLPT e TOPIK.** Fazem sentido a partir do nível 2. No MVP, só mapear o conteúdo aos níveis.
- **Keigo e pitch accent completos.** No MVP entram só noções e marcação nos dados.
- **Escrita manual com reconhecimento de traço.** É cara de fazer bem. No MVP fica a animação da ordem dos traços com traçado guiado simples.
- **Notícias no modo imersão.** Exigem licença ou produção contínua. Usar textos próprios.
- **Avaliação automática de pronúncia.** Sem evidência confiável, não entra (o próprio briefing proíbe apresentá-la como precisa). O shadowing no MVP é gravar, ouvir e se autoavaliar.

### Ausentes no briefing, que eu recomendo

- **Revisão de conteúdo por nativos.** É o maior risco de qualidade. Todo conteúdo comercial precisa de revisão humana nativa registrada no item (campo `reviewed_by`).
- **Política de idade e privacidade (LGPD e GDPR).** Cerca de 70% dos alunos de japonês na Coreia estão no ensino fundamental ou médio. Definir a idade mínima e o tratamento de dados de menores antes do beta.
- **Modo offline leve / PWA.** Revisões no celular sem conexão estável. Fica depois do MVP, mas a arquitetura deve permitir.
- **Recuperação de streak e pausa planejada.** Gamificação sem punição, coerente com a estratégia de motivação.
- **Exportar dados** (vocabulário em CSV ou Anki). Gera confiança e atende a LGPD.
- **Painel interno de conteúdo** (validação e pré-visualização de aulas). No MVP é um script de validação via linha de comando.
- **Telemetria pedagógica.** Tempo por exercício, taxa de erro por item e abandono por aula, para melhorar o currículo com dados.

## 4. Público e ordem de lançamento

1. **Alpha (fase 7):** o fundador, estudando japonês com a interface em português.
2. **Beta (fase 9):** lusófonos aprendendo japonês ou coreano, porque a concorrência em português é baixa.
3. **Expansão:** inglês como interface (maior mercado) e coreano como interface para aprender japonês (modo comparativo).

## 5. Monetização (futura, depois da validação)

- **Grátis:** curso introdutório (nível 1), exercícios fundamentais, revisão de vocabulário e progresso básico.
- **Premium (meta de US$ 8 a 12 por mês, com preço regional):** professor de IA, voz, planos adaptativos avançados, relatórios e conteúdo dos níveis 2 em diante.
- O custo da IA por usuário precisa de teto (limite diário de mensagens ou de minutos de voz) antes de ser vendido.
- Nada de pagamento antes de validar a experiência de aprendizagem (regra do briefing).

## 6. Métricas de sucesso

| Métrica | Por que | Meta inicial (beta) |
| --- | --- | --- |
| Retenção em 7 e 30 dias | O produto sustenta o hábito? | D7 acima de 30% (a validar) |
| Tarefas can-do concluídas | O aluno consegue fazer coisas reais? | Mais de 70% de quem conclui a unidade |
| Retenção de memória medida (taxa de acerto em revisões) | O SRS está funcionando? | Perto da retenção-alvo de 90% |
| Ganho em avaliação de unidade (pré × pós) | Ensina de verdade? | Ganho positivo e significativo |
| Abandono por aula | Onde o currículo trava? | Nenhuma aula com abandono 2 vezes acima da média |

As metas são hipóteses para calibrar no beta, não promessas.

## 7. Revisão de 2026-12-13 (proposta)

Proposta de valor: **"Não só estude. Viva o idioma."** (em inglês, quando houver interface em inglês: "Don't just study a language. Live it."). Personalização por objetivo via trilhas no MVP (Viagem, Cultura e amizades, Estudos e exames); Modo Exame JLPT/TOPIK e tutor de IA depois do Alpha. Decisões por proposta, riscos e custos: `docs/STRATEGY_REVISION.md`.

Adendo de mercados (aprovado em 2026-12-13): lançamento em **pt-BR + inglês**; expansão por interface (es, id; depois vi, zh-TW, th) antes de explicações; cursos cruzados ko→ja e ja→ko como cursos próprios; China continental como projeto separado. Pesquisa: `docs/research/2026-12-mercados-e-idiomas-base.pdf`.
