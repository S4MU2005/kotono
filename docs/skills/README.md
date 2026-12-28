# Recursos de design do Kotono

As pastas `.agents/skills` e `.claude/skills` contêm entradas locais equivalentes para Codex e Claude Code. Cada entrada aponta para material de consulta compartilhado nesta pasta. O guia `kotono-design` orienta a seleção. A instalação usa adaptações locais das seis habilidades, com escopo reduzido aos fluxos do Kotono. A aplicação não carrega essas referências em tempo de execução.

## Como usar

Para conteúdo e layout, combine `frontend-design` com o modo Read ou Operate de `impeccable`. Em telas com japonês, coreano ou mandarim, consulte primeiro [CJK](unslop/cjk.md). Para revisão, use `web-design-guidelines` e as regras específicas de `vercel-react-best-practices`. Compare os resultados no navegador, inclusive com teclado e em telas estreitas.

A busca de `ui-ux-pro-max` funciona com Node.js a partir da raiz do projeto. Todos os termos precisam ocorrer na mesma linha. O utilitário apresenta até oito resultados. A ordem favorece categorias e títulos pertinentes.

```sh
node scripts/design-search.mjs touch
node scripts/design-search.mjs focus
node scripts/design-search.mjs motion reduced
node scripts/design-search.mjs education
```

O [catálogo](ui-ux-pro-max/guide.json) conserva o domínio e o número da linha original em cada registro. A seleção de 331 registros cobre orientações de UX web e móvel, movimento, React, Next.js e referências de cores e tipografia para estudo e leitura. A busca local usa correspondência textual. O gerador completo do projeto de origem e as extensões para navegadores ficam fora desta distribuição.

## Procedência

As revisões dos cinco repositórios constam em [sources.json](../sources.json).

| Fonte | Material incorporado | Licença |
| --- | --- | --- |
| heydamir/unslop, Damir Sokolovsky | Referências de tipografia e composição, trechos adaptados de revisão | [CC BY 4.0](unslop/LICENSE.txt) |
| nextlevelbuilder/ui-ux-pro-max-skill | Seleção de dados, convertida de CSV para JSON sem os campos de código e URLs de importação | [MIT](ui-ux-pro-max/LICENSE.txt) |
| pbakaus/impeccable | Excertos dos modos de trabalho, critérios e rubrica, sem comandos de automação | [Apache 2.0](impeccable/LICENSE.txt) e [avisos](impeccable/NOTICE.md) |
| anthropics/skills | Trechos de frontend-design selecionados para a interface e os textos | [Apache 2.0](frontend-design/LICENSE.txt) |
| vercel-labs/agent-skills | Nove regras de React e a referência web incluída pelo projeto | [MIT](vercel/LICENSE.txt), conforme declarado no README da origem |

O arquivo [command.md](vercel/command.md) conserva o conteúdo da revisão 434b7f91364665f2f733b310ec54809bf8f37937 de vercel-labs/web-interface-guidelines, com SHA-256 d246b026f4f29b5823a9cc857f9edf3d2507002e055e32040cadeaf3b38e0234.

As entradas são próprias do Kotono. Os exemplos de código servem para leitura. As ferramentas originais de instalação, hooks, downloads e telemetria não foram incluídas. Ao atualizar, valide origem, licença, instruções e dados antes de substituir uma referência.
