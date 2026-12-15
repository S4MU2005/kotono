# Evidência e decisões

Cada linha liga uma decisão do Kotono a fontes de [sources.json](sources.json) pelo id. O registro diz até onde cada fonte foi lida. **Só resumos foram lidos**: antes de publicar um número em marketing ou artigo, leia o texto completo.

| Tema | O que a evidência sustenta | Decisão no Kotono | O que ela não sustenta |
| --- | --- | --- | --- |
| Espaçamento | Espaçar ajuda muito em L2, e intervalos longos ganham no teste tardio (`kim-webb-2022`, `cepeda-2006`) | FSRS por item e faceta | Que 90% de retenção-alvo seja o ideal. Intervalos crescentes e iguais empataram: a vantagem do FSRS é eficiência (`ye-2022`), não um ritmo mágico |
| Recuperação ativa | Tentar lembrar ensina mais que reler (`adesope-2017`) | A pergunta vem antes da resposta | Que reconhecer (múltipla escolha) equivalha a produzir |
| Esquecimento | O ganho cai bastante até o teste tardio, mais na forma que no significado (`webb-2020`) | Acerto no dia não conta como domínio; `meaning_recall` e `writing` pesam mais que `meaning_recognition` como prova | — |
| Intercalação | Ajuda a distinguir categorias parecidas e gramática (`brunmair-richter-2019`, `nakata-suzuki-2019`) | Misturar contrastes confundíveis: は/が, 이에요/예요, registros | **Misturar tudo.** Em estudos com palavras, o bloco foi melhor. Vocabulário novo começa agrupado por situação e só depois se mistura |
| Erros no treino | Misturar gera mais erro na hora e melhor resultado depois (`nakata-suzuki-2019`) | Não facilitar só porque o acerto caiu numa sessão mista | — |
| Ensino explícito | Supera o implícito, com a ressalva do tipo de teste (`norris-ortega-2000`, `goo-2015`) | Explicação curta: forma, sentido, uso e contraste, depois do exemplo | Aula expositiva longa |
| Produção | Para produzir, é preciso praticar produção (`shintani-2013`) | Toda aula termina com produção; conferir a proporção de escolha múltipla | Abandonar a compreensão: ela também funciona |
| Feedback | Corrigir ajuda e dura (`li-2010`); levar o aluno a se corrigir ganhou de reformular por ele (`lyster-saito-2010`) | Primeiro uma pista e nova tentativa, depois a resposta com o porquê | O mesmo tamanho de efeito em aplicativo: os estudos são de sala de aula |
| Tarefas | Programas por tarefas têm resultado positivo (`bryfonski-mckay-2017`), com cautela (`boers-2020`) | Can-do e Missões | Promessa de efeito |
| Pronúncia | Melhora traços específicos em fala monitorada (`saito-plonsky-2019`) | Pares mínimos e shadowing com foco em um traço | Nota automática de pronúncia ou de sotaque |
| Shadowing | Melhorou a percepção de fonemas (`hamada-2016`, 43 alunos) | Prática curta, sem nota | Que ensine conversação |
| Pitch accent | Treino com várias vozes e contextos generaliza (`shport-2016`) | A partir do nível 2, com **vozes variadas** | Uma voz sintetizada só basta |
| Pragmática | Há uma síntese de 58 estudos (`taguchi-2015`); ler antes de citar resultado | Registro ensinado de forma explícita | Números |
| Carga cognitiva | A memória de trabalho é limitada para o que é novo (`sweller-2019`) | Uma novidade por vez; apoio que se retira | Um número exato de itens por aula. Os limites do Kotono são hipóteses a calibrar |
| L1 | Provar transferência exige comparar grupos (`jarvis-2000`) | Tabela de L1 é hipótese que o dado do aluno confirma ou descarta | "Você errou porque fala português" |

## Lacunas encontradas

- Nenhum estudo localizado sobre **brasileiros e as três séries de oclusivas do coreano**. Há sobre falantes de outras línguas (`seo-2022`, não lido).
- Sobre **brasileiros e as moras especiais do japonês**, dois trabalhos: `doi-1995` e `fazolin-barbosa-2019`. Nenhum foi lido na íntegra; são a primeira leitura a fazer.
- Nenhum teste público localizado sobre **honoríficos coreanos em modelos de linguagem**. Para o japonês há `sekizawa-yanaka-2024`, que aponta falhas em frases complexas.
- O limite de "5% de itens desconhecidos" da PEDAGOGY §2 não foi conferido nesta pesquisa.

## Como acrescentar uma fonte

1. Registre em `sources.json` com `verification` honesto. Só `abstract_read` e `page_read` permitem preencher `finding`; o schema recusa o resto.
2. Rode `scripts/check.ts --online`, que confere o título de cada DOI no Crossref.
3. Nunca cite de memória. Se não achou, escreva em "Lacunas".
