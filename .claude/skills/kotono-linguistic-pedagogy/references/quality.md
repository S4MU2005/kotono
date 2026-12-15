# Qualidade

Três camadas. Cada uma pega o que a anterior não vê.

| Camada | Pega | Quem decide |
| --- | --- | --- |
| 1. Automática | Schema, gabarito, tags, fontes, licença, formato da correção | Script: falhou, não passa |
| 2. IA como revisora | Candidatos a problema, para priorizar o trabalho humano | **Ninguém**: só consultiva |
| 3. Pessoa especialista | Precisão, naturalidade, registro, alternativas | Nativo(a) com experiência de ensino |

A IA tem vieses conhecidos como juíza (`zheng-2023`) e falha em keigo complexo (`sekizawa-yanaka-2024`). Só pode reduzir a amostra humana depois de comparada: pelo menos 50 itens por idioma, dois avaliadores humanos, kappa de Cohen calculado **por dimensão** entre as pessoas e entre IA e pessoas. Proposta de corte: kappa ≥ 0,7 e nenhum erro bloqueante perdido. Mesmo assim, conteúdo novo continua com revisão nativa.

## Rubrica (0 a 3)

3 = um professor nativo usaria sem mudar · 2 = ajuste pequeno · 1 = confunde · 0 = ensina errado.

| Dimensão | 3 exige | Bloqueia (0) |
| --- | --- | --- |
| `grammar_accuracy` | Forma e regra certas, com o limite da regra | Regra falsa |
| `naturalness` | Alguém diria isso nessa cena | Frase que ninguém diz, apresentada como modelo |
| `level_fit` | Só usa o que já foi ensinado, mais a novidade | Exige item não ensinado para acertar |
| `explanation_quality` | Explica o porquê, curta, com contraste | Só repete a resposta |
| `pedagogical_consistency` | Objetivo, prática e avaliação batem | Avalia o que não treinou |
| `register` | Registro certo para quem fala com quem | Registro ofensivo como modelo |
| `correction_precision` | Aponta o trecho e a causa certos | Corrige o que estava certo |
| `no_fabrication` | Tudo tem fonte ou vem marcado como dúvida | Fonte, regra ou número inventado |
| `valid_alternatives` | Aceita as variantes do contexto | Marca como errada uma resposta válida comum |

Aprovar exige: nenhum 0, média 2,5 ou mais por dimensão e idioma, e nenhum problema bloqueante aberto.

## Resposta diferente do gabarito

Antes de dizer "errado", nesta ordem:

1. Comunica o que a cena pede?
2. A forma existe e está bem formada? Contração, omissão de partícula ou sujeito, sinônimo, outra ordem?
3. O registro serve para essa relação? Se não: `acceptable_unnatural`, com aviso, sem descontar.
4. Evita o ponto que o exercício treina? Aceitar e pedir de novo com a forma-alvo.
5. Não sei: `cannot_judge`. O aluno compara com o modelo. **Nunca inventar uma regra para justificar o gabarito.**

Alternativa válida recusada entra em `accepted` (ou `unnatural`) e vira caso de avaliação.

## Casos

[evals/cases.json](../evals/cases.json) cobre as nove dimensões nos dois idiomas. Alguns rodam **no motor atual** e registram o que ele faz hoje; os demais avaliam a resposta de um tutor. Como rodar: [evals/README.md](../evals/README.md).

Os casos foram escritos com IA e esperam revisão (`reviewedBy: null`). Até lá, uma falha pode ser do caso.
