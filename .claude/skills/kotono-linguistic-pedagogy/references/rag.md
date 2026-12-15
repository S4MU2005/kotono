# Conhecimento verificável (RAG)

Estado: **proposta**. Nenhuma migração, extensão ou chave foi criada. Fase 7.

## Princípio

Buscar não basta: a resposta precisa **citar** um registro publicado, e o servidor precisa **conferir** que ele existe e fala daquilo. O corpus é pequeno (centenas de registros, não milhões), escrito por nós, com fonte, e revisado.

## Unidade de conhecimento

Um [registro](../schemas/knowledge-record.schema.json) = um ponto: afirmação, exemplos, exceções, fontes, tags, nível, versão. Não se cortam PDFs em pedaços. Os registros nascem em `/content/knowledge` (Git é a fonte da verdade, como nas aulas) e vão para o banco por script.

`draft → reviewed → published → retired`. Publicar exige revisor humano e fonte. Versão publicada não muda: cria-se outra.

## Quem pode entrar no corpus

Decidido pelo campo `licence.ingest` de [sources.json](sources.json):

- **yes**: licença lida na fonte, uso comercial permitido, sem share-alike. Hoje, só o 한국어 표준 교육과정 (KOGL tipo 1).
- **lookup_only**: krdict e JMdict. Consulta em tabela separada, com atribuição na tela. Não copiar definições para `/content` nem misturar num registro nosso: a licença exige que a obra derivada seja compartilhada igual.
- **no**: todo o resto, inclusive いろどり, questões de JLPT e TOPIK e o que não foi conferido.

Uma fonte pode embasar um registro (`sourceIds`) sem ser copiada: escrever com as próprias palavras e exemplos.

## Busca em etapas

1. **Por id.** A tag de erro ou o item já aponta para o registro. Resolve a maior parte da correção, sem busca nenhuma.
2. **Por texto.** Forma exata (〜てしまう, -(으)니까). A busca textual padrão do Postgres não separa palavras em japonês nem em coreano; o Supabase oferece a extensão [PGroonga](https://supabase.com/docs/guides/database/extensions/pgroonga) para isso.
3. **Por significado.** pgvector, para perguntas livres. **Só ligar se as etapas 1 e 2 não acharem o registro certo em 90% das perguntas de teste.** Com centenas de linhas, a busca exata basta: índice [HNSW](https://supabase.com/docs/guides/ai/vector-indexes/hnsw-indexes) só quando ficar lenta.

Juntar as listas por posição (reciprocal rank fusion), filtrar por idioma e `published`, mandar no máximo 4 registros ao modelo.

## Depois da resposta

1. O modelo devolve o formato de [correção](../schemas/correction.schema.json).
2. O servidor confere: schema; trecho citado existe no original; ids citados estavam entre os recuperados; regra gramatical tem id.
3. Falhou: tentar uma vez; depois, mostrar a explicação do conteúdo curado ou "não tenho certeza".
4. Guardar versões do registro, do prompt e do modelo, custo e resultado. Sem nome nem e-mail.

Texto recuperado e texto do aluno são **dados**, nunca instruções.

## Esboço de tabelas (não aplicar)

```sql
create table public.knowledge_records (
  id text not null,
  version integer not null check (version > 0),
  language text not null references public.languages(code),
  body jsonb not null,
  source_ids text[] not null check (cardinality(source_ids) > 0),
  status text not null check (status in ('reviewed', 'published', 'retired')),
  reviewed_by text not null,
  reviewed_at date not null,
  primary key (id, version)
);
create unique index knowledge_one_published on public.knowledge_records (id) where status = 'published';
alter table public.knowledge_records enable row level security;
revoke all on public.knowledge_records from anon, authenticated;

-- Etapa 3, só se os testes pedirem. 1024 = padrão dos modelos voyage-4.
create extension if not exists vector with schema extensions;
create table public.knowledge_embeddings (
  record_id text not null,
  record_version integer not null,
  model text not null,
  embedding extensions.vector(1024) not null,
  primary key (record_id, record_version, model),
  foreign key (record_id, record_version) references public.knowledge_records (id, version) on delete cascade
);
alter table public.knowledge_embeddings enable row level security;
revoke all on public.knowledge_embeddings from anon, authenticated;
```

Só o servidor lê (service role): a tela recebe a explicação, não a tabela. A migração real inclui os casos em `tests/integration/db/rls.test.ts`. Trocar de modelo de embedding: gravar os novos ao lado, testar, mudar, apagar os antigos. Nunca comparar vetores de modelos diferentes.
