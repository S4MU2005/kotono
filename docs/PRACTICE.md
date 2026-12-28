# Prática de japonês e mandarim

Abra /pt/practice ou /en/practice. O painel Hoje oferece um link. Com Supabase configurado a rota requer login. Sem credenciais ela funciona localmente. As revisões e frases ficam no navegador deste dispositivo, compartilhadas por quem usa o mesmo perfil. Limpar o armazenamento apaga os dados. Não há envio de respostas ao banco, avanço na trilha oficial nem alteração do nivelamento. O áudio usa as vozes do sistema, que podem depender de conexão.

O piloto tem sete conceitos e 14 cartões de evocação com FSRS. O seletor de duração controla o cronômetro. Use o caderno para copiar as vogais animadas e os kanji numerados. Em mandarim escolha o caractere e toque em Traçar. Revise a tradução após ouvir a frase. O conteúdo aguarda revisão nativa. Ainda não há curso completo de mandarim nem avaliação de voz.

## Dependências e referências

- Hanzi Writer 3.7.3 e Hanzi Writer Data 2.0.1. O carregador local inclui apenas os oito caracteres necessários. O adaptador de eventos depende da implementação da versão fixada. Ao atualizar, testar a limpeza dos listeners de mouse e toque. Licença dos dados em public/practice/ARPHICPL.TXT.
- AnimCJK fornece cinco SVG de kana sob LGPL. KanjiVG fornece sete SVG de kanji sob CC BY-SA 3.0. Arquivos originais com seus créditos. Fontsource substitui downloads do Google durante o build e oferece Noto Sans SC na página de prática.
- O guia local kotono-design reúne critérios de Impeccable, Unslop, UI UX Pro Max, Anthropic e Vercel. Não instala os agentes ou scripts externos. React Bits inspirou a transição CSS. shadcn/ui serviu como referência de estados de controle. Lute inspirou a coleção de frases. Fluent Emoji e Flowith ficam como catálogos opcionais.
- docs/sources.json registra as 17 revisões baixadas fora da aplicação. Os hashes identificam os tarballs de branch baixados. URLs de commit podem gerar arquivos com prefixos e hashes diferentes. Não redistribuir o acervo. Conferir a licença de cada item antes de incorporar.

## Verificação

Rode npm ci --ignore-scripts, npm run typecheck, npm test e npm run build. Para testar sem credenciais, execute o teste Playwright de prática em um servidor local sem configuração do Supabase. Não use a conta real em testes de integração.
