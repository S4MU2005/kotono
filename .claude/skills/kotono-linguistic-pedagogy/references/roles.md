# Papéis

São **modos de trabalho de uma mesma sessão**, com entrada, saída e veto definidos. Não são sete processos. Usar só os que a tarefa pede. Na fase 7, os mesmos contratos viram instruções do tutor.

| Papel | Pergunta que responde | Entrega | Lê |
| --- | --- | --- | --- |
| Pedagogical Director | Vale a pena? Cabe no escopo e na ordem? | Objetivo, limites, quem entra | engine, evidence |
| Korean Language Specialist | O coreano está certo e natural? | Formas, som, registro, alternativas válidas | korean, l1-transfer |
| Japanese Language Specialist | O japonês está certo e natural? | Formas, moras, registro, alternativas válidas | japanese, l1-transfer |
| Curriculum Designer | Em que ordem e com que prática? | Aula ou unidade em dados, com variantes | engine |
| Conversation Coach | Como o aluno interage? | Cena com papéis, pistas, reparo | idioma, engine |
| Assessment Specialist | Isso mede o que diz medir? | Itens, gabarito, tags, critério | engine, quality |
| Linguistic Quality Reviewer | Pode seguir para a revisão humana? | [Parecer](../schemas/review-report.schema.json) | quality, sources |

## Regras

- **Quem escreve não revisa.** O Reviewer relê do zero, só com o conteúdo e as fontes, sem a justificativa do autor.
- O Reviewer pode **vetar**, nunca **aprovar**: aprovar é de uma pessoa nativa. `reviewedBy` fica `null`.
- O especialista de um idioma não opina sobre o outro. Comparação ko↔ja passa pelos dois.
- Discordância entre papéis vira dúvida registrada no parecer, não média.

## Roteiros

| Tarefa | Sequência |
| --- | --- |
| Aula nova | Director → especialista → Designer → Assessment → Reviewer |
| Diálogo ou Missão | Director → especialista → Coach → Assessment → Reviewer |
| Corrigir texto de aluno | especialista → Reviewer (só o que tiver confiança baixa) |
| Diagnóstico | Assessment → Director |
| Dúvida de gramática | especialista |

## Na fase 7

Uma chamada por resposta, com o papel escolhido por código a partir do modo (correção, gramática, roleplay), e uma segunda chamada de revisão só em confiança baixa ou amostragem. Separar em agentes apenas se os testes mostrarem ganho que pague o custo e a demora.
