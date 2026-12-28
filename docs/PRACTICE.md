# Kotono • Caderno de prática

O painel Hoje abre /pt/practice ou /en/practice. Com as chaves públicas do Supabase configuradas, a rota requer uma sessão válida. Sem elas o caderno funciona localmente como convidado.

## Estudo

Sete aulas sobre compras, escolhas, biblioteca, transporte, pessoas, natureza e rotina. Cada uma reúne três conceitos nos dois idiomas. A seleção de 5, 25 ou 60 minutos ajusta a meta para 2, 6 ou 18 cartões. O cronômetro é opcional. O plano diário organiza revisões vencidas antes das palavras novas. Selecionar uma aula limita o treino a ela.

O aluno pode digitar ou responder no caderno antes de conferir. A comparação literal aceita a palavra, leitura em kana, romaji ou pinyin cadastrado. É uma dica para autoavaliação, sem nota. Cada cartão mantém seu próprio intervalo FSRS. O resumo permite retomar dificuldades. A página não atribui domínio, não altera o nivelamento e não libera as avaliações oficiais. O material ainda aguarda revisão nativa.

O áudio depende de vozes japonesas e chinesas do sistema e pode precisar de internet. O treino japonês usa diagramas e cópia no papel. O mandarim aceita traços por toque ou mouse. A prática não avalia pronúncia.

## Caderno e conta

A chave de armazenamento no navegador separa contas e o perfil convidado. O convidado recupera os dados anteriores do piloto. Para levar o progresso local para uma conta, exporte como convidado e mescle o arquivo na conta de destino. Os arquivos contêm histórico de estudo e marcadores. Mantenha-os privados.

A sincronização é manual. Antes de disponibilizá-la, aplique a migração supabase/migrations/20261228000100_practice.sql ao ambiente de destino pelo fluxo habitual do projeto. Ela cria uma tabela protegida por RLS. O servidor confere se a conta corresponde à sessão e usa controle de versão com até três tentativas. As revisões e marcações mais recentes por cartão prevalecem. Alterações concorrentes ao mesmo cartão não se somam. O relógio do aparelho deve estar correto. Se o servidor falhar, o caderno local continua disponível. Use Sincronizar em ambos os aparelhos ao alternar entre eles. A versão portátil opera só com arquivos.

## Dependências

Hanzi Writer 3.7.3 usa 26 caracteres locais do Hanzi Writer Data 2.0.1. O adaptador de eventos depende dessa versão. Ao atualizar, teste a remoção de listeners no descarte. Licença em public/practice/ARPHICPL.TXT. AnimCJK fornece cinco vogais sob LGPL. KanjiVG fornece os diagramas numerados sob CC BY-SA 3.0, com créditos originais. Fontsource fornece fontes locais ao site. O mascote é uma ilustração original criada para o Kotono.

O guia kotono-design reúne critérios de Impeccable, Unslop, UI UX Pro Max, Anthropic e Vercel. React Bits inspirou a transição CSS. shadcn/ui serviu como referência de controles e Lute de coleção de frases. Fluent Emoji e Flowith são catálogos opcionais. docs/sources.json registra as 17 revisões externas. Os hashes identificam os arquivos de branch baixados e podem diferir dos pacotes de commit. Confira a licença antes de incorporar materiais.

## Verificação

Use npm ci --ignore-scripts, npm run typecheck, npm test e npm run build. Exercite tests/e2e/practice.spec.ts em uma instância local sem credenciais reais. Os testes PGlite simulam papéis e identidades para verificar as políticas. Antes de publicar valide a troca de aparelho com duas contas de teste em um ambiente de homologação.
