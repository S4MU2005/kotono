---
name: kotono-linguistic-pedagogy
description: Pedagogia e linguística de japonês e coreano para o Kotono. Use sempre que a tarefa envolver escrever ou revisar aula, exercício, diálogo, Missão ou explicação em /content; decidir se uma resposta de aluno está certa, natural ou no registro adequado; criar ou mudar gabarito, tag de erro, can-do, critério de domínio ou regra do motor de aprendizagem; diagnosticar aluno; citar evidência sobre aquisição de línguas; avaliar se uma fonte pode ser usada; ou projetar o tutor de IA, o RAG e suas avaliações. Use também para dúvidas de gramática, pronúncia, keigo, 높임말, kanji, Hangul, JLPT ou TOPIK dentro do projeto, mesmo que ninguém diga "pedagogia". Não use para layout, banco de dados ou deploy que não mudem o ensino.
---

# Pedagogia linguística do Kotono

O Kotono ensina a **usar** japonês e coreano. O maior risco é ensinar errado com segurança. Por isso esta skill separa o que tem evidência, o que é hipótese e o que só um falante nativo decide.

## Antes de começar

Leia o que a tarefa toca. Os documentos do projeto valem mais que esta skill: se discordarem, siga o documento e avise.

| Tarefa | Documentos do projeto | Desta skill |
| --- | --- | --- |
| Escrever aula | currículo do idioma, `docs/PEDAGOGY.md`, plano da fase atual, itens já em `/content` | [engine](references/engine.md), guia do idioma, [briefing](templates/lesson-brief.md), [modelo](templates/lesson.template.ts) |
| Corrigir resposta ou gabarito | o exercício em `/content` | guia do idioma, [quality](references/quality.md) |
| Regra do motor, domínio, diagnóstico | `docs/LEARNING_ENGINE.md` e `src/modules/learning` | [engine](references/engine.md), [evidence](references/evidence.md) |
| Dificuldade por língua nativa | `docs/PEDAGOGY.md` | [l1-transfer](references/l1-transfer.md) |
| Usar uma fonte | `THIRD_PARTY.md` | [sources.json](references/sources.json) |
| Tutor, RAG, papéis | `docs/PEDAGOGICAL_INTELLIGENCE.md` (proposta) | [rag](references/rag.md), [roles](references/roles.md) |

Guias dos idiomas: [japonês](references/japanese.md) · [coreano](references/korean.md).

## Como trabalhar

1. **Escolha os papéis** em [roles](references/roles.md). São modos da mesma sessão. Antes de entregar, releia do zero no papel de revisor: quem acabou de escrever não vê o próprio erro.
2. **Defina o objetivo** como ação + condição + critério. Sem isso, não dá para saber se a aula funcionou.
3. **Confira nos dados o que já foi ensinado.** Uma aula que exige item não ensinado mede sorte.
4. **Escreva** em pt-BR e en, com uma novidade por vez e uma cena inédita no fim.
5. **Levante as respostas válidas** antes de fechar o gabarito: omissão de sujeito ou partícula, contração, outra ordem, outro registro. Recusar uma resposta certa custa a confiança do aluno.
6. **Valide** com os comandos abaixo e relate a saída real.
7. **Prepare a revisão nativa** com [este modelo](templates/native-review.md) e as dúvidas escritas.

## Limites

- `reviewedBy` é de uma pessoa. Nunca preencha por IA. A opinião de outro modelo não é revisão.
- Só afirme como evidência o que está em `sources.json`, com os limites de lá. Fonte nova passa pelo mesmo registro. Se não achou, escreva que não achou.
- Só entra no RAG o que o registro permite ingerir. いろどり, questões de JLPT e TOPIK e fontes sem licença conferida ficam fora.
- Acento japonês (`pitch`) só com fonte. Pronúncia não recebe nota.
- Na dúvida sobre a resposta de um aluno, `cannot_judge` é melhor que uma regra inventada.
- Aula não é gerada na hora para o aluno: a IA ajuda a escrever antes, e o aluno recebe conteúdo validado.
- Mudar o escopo, migrar banco, contratar serviço ou publicar pede aprovação do dono (`CLAUDE.md`).

## Validar

```powershell
npm run content:build
```

```powershell
npx tsx --tsconfig tsconfig.json .claude/skills/kotono-linguistic-pedagogy/scripts/run-evals.ts
```

```powershell
npx tsx --tsconfig tsconfig.json .claude/skills/kotono-linguistic-pedagogy/scripts/check.ts
```

O primeiro valida o curso. O segundo mostra o que o corretor faz com respostas fora do gabarito ([detalhes](evals/README.md)). O terceiro confere a própria skill: use `--write` depois de mudar `schemas/schemas.ts` e `--online` depois de mudar fontes.
