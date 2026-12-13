# Pedagogia — Kotono

## 1. Princípio central

O aluno aprende a **entender e produzir** frases na língua-alvo para fazer coisas reais. Tradução é uma ferramenta de apoio, nunca o centro. Nenhum método garante fluência: o Kotono usa práticas com boa evidência e mede o resultado.

## 2. Os dez princípios e como cada um vira produto

| Princípio | O que diz a evidência (resumo) | Como aparece no Kotono |
| --- | --- | --- |
| Spaced repetition | Revisões espaçadas retêm mais que revisões concentradas | FSRS por item e habilidade no Memory Lab |
| Active recall / retrieval practice | Lembrar ativamente fixa mais que reler | A maioria dos exercícios pede produção ou escolha **antes** de mostrar a resposta; revisões começam pela pergunta, nunca pela resposta |
| Comprehensible input | Input um pouco acima do nível (i+1) sustenta a aquisição | Diálogos e leituras com no máximo cerca de 5% de itens desconhecidos, glosados; furigana e romanização retirados aos poucos |
| Shadowing | Ajuda prosódia e fluidez quando o áudio é bom | Blocos de shadowing: ouvir, repetir junto, gravar e comparar. Autoavaliação, sem nota automática |
| Sentence mining | Vocabulário aprendido em frase é lembrado e usado melhor | Toda palavra entra no SRS com uma frase de exemplo do diálogo; o aluno pode salvar frases |
| Interleaving | Misturar tópicos melhora a discriminação (ex.: は × が) | Sessões de revisão e aulas de consolidação misturam conteúdo novo e antigo |
| Error-based learning | Erro com feedback explicativo ensina, se não for punitivo | Feedback sempre explica o porquê; erros recorrentes viram mini-exercícios; sem vidas nem punição |
| Can-do learning | Metas comunicativas concretas orientam e motivam (base no JF Standard e no QECR) | Cada unidade e aula começa com "Ao final você consegue..." e termina com uma tarefa can-do |
| Roleplay | Simular situações reais transfere para o uso | Roleplays roteirizados com escolhas no MVP; roleplay livre com IA depois |
| Motivação por competência | Sensação de competência sustenta a motivação; pressão atrapalha | O dashboard mostra o que o aluno já consegue fazer; streak com pausa planejada e sem punição |

## 3. Ciclo de aprendizagem de um item

```
apresentação em contexto → reconhecimento → recuperação guiada → produção
        ↓                                                         ↓
   revisão FSRS (por habilidade)  ←─────  erros alimentam  ─────  uso em diálogo / roleplay
```

Uma palavra só conta como "dominada" para uma habilidade quando o aluno acerta essa habilidade em revisões espaçadas, não na mesma sessão em que aprendeu.

## 4. Estrutura da aula (adaptável)

1. Objetivo can-do
2. Aquecimento: 2 a 4 itens de revisão
3. Vocabulário em contexto (imagem, frase e áudio; nunca lista solta)
4. Diálogo modelo
5. Explicação gramatical curta: forma, significado, uso e contraste
6. Prática guiada (reconhecimento)
7. Recuperação ativa (produção curta)
8. Escuta
9. Produção de frases
10. Roleplay roteirizado
11. Feedback e resumo
12. Itens agendados no SRS

Nem toda aula usa os 12 blocos. As aulas de escrita (kana e Hangul) usam um formato próprio: apresentação do caractere, mnemônico, ordem dos traços, reconhecimento, leitura de palavras reais e ditado.

## 5. Regras de feedback

- Corrigir primeiro o que impede a compreensão, depois a gramática, depois a naturalidade.
- Diferenciar "errado" de "correto, mas pouco natural" (com aviso, sem descontar).
- Iniciante: no máximo 3 pontos de correção por resposta.
- Elogio específico quando o aluno acerta algo difícil.
- O mesmo erro 3 vezes vira um mini-exercício focado.

## 6. Escrita e romanização

- **Japonês:** romanização (Hepburn) só enquanto o aluno aprende kana. Cada palavra mostra romaji até o aluno dominar a leitura dos kana dela. Kanji aparecem com furigana até serem dominados.
- **Coreano:** o Hangul é ensinado na primeira semana. A romanização revisada aparece só nas aulas de Hangul e é retirada assim que o caractere é dominado.

## 7. Registro e formalidade

Todo exemplo carrega uma etiqueta: [です・ます] / [普通形] / [敬語] ou [해요체] / [반말] / [합쇼체]. O nível 1 ensina o registro educado como padrão e mostra o casual só para reconhecimento.

## 8. Honestidade pedagógica

- Equivalências entre JLPT, TOPIK e QECR são aproximadas.
- O JLPT não publica listas oficiais de vocabulário e kanji desde 2010. Os números por nível são estimativas.
- Passar no JLPT ou no TOPIK não equivale a fluência comunicativa. As trilhas de exame são complementares.
- O professor de IA (futuro) não pode inventar regras nem dar nota de pronúncia sem evidência (ver [LEARNING_ENGINE.md](LEARNING_ENGINE.md)).

## 9. Garantia de qualidade do conteúdo

1. Conteúdo escrito como dados versionados e validado por schema.
2. Checagem automática: furigana, IDs, áudio, respostas aceitas e nível do vocabulário.
3. **Revisão por falante nativo** registrada por item antes do Beta.
4. Métricas de erro e abandono por exercício identificam conteúdo ruim depois do lançamento.

## 10. Ciclo Discover → Master (proposta de 2026-12-13)

O ciclo Discover → Understand → Practice → Speak → Correct → Remember → Master mapeia nos blocos atuais da aula. As lacunas são **Speak** e **Correct** para a fala. Proposta: reconhecimento de fala do navegador comparado com a frase esperada, separando **erro de reconhecimento** ("o reconhecimento entendeu X") de **erro linguístico**, sem nunca afirmar erro de pronúncia sem evidência. "Aula dominada" passa a exigir todas as facetas treinadas como "conhecidas" (revisão espaçada certa). Ver `docs/STRATEGY_REVISION.md` §4.8 e §7.
