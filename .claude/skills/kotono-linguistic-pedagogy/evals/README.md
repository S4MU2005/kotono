# Avaliações

Na raiz do projeto:

```powershell
npx tsx --tsconfig tsconfig.json .claude/skills/kotono-linguistic-pedagogy/scripts/run-evals.ts
```

Roda os casos com `engine` no **corretor atual**, sem IA e sem custo. Os outros casos só rodam quando existir um tutor.

- `✓ certo`: fez o esperado.
- `△ lacuna`: resposta válida que o gabarito não conhece. É uma fila de melhorias, não uma falha do script.
- `? decidir`: espera um revisor nativo.
- `✗ mudou`: o comportamento é outro desde a última vez. O script falha.

Para avaliar um tutor, dê ao modelo **só** `context` e `input`, nunca `expected`. Salve as respostas e passe o arquivo ao script:

```json
[{ "caseId": "ja.gram.ni-au", "verdict": "incorrect", "tags": [], "text": "会う pede に: 友だちに会いました。", "human": 3 }]
```

`mustMention` só prova que a palavra apareceu. Passar no script **não** quer dizer que a explicação está boa: isso é o `humanCheck`, julgado por uma pessoa com a rubrica de [quality.md](../references/quality.md).

Os gabaritos destes casos foram escritos por IA e têm `reviewedBy: null`. Antes de usá-los para aprovar um tutor, um falante nativo precisa conferi-los.

Todo falso erro ou acerto indevido visto em uso real vira um caso novo. Mantenha parte dos casos fora dos prompts e exemplos, para não treinar para a prova.

[evals.json](evals.json) testa a própria skill: pedidos reais e o que a resposta precisa ter.
