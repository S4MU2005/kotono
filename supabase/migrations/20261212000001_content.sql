-- Conteúdo pedagógico. Escrito só pelo seed (service role); lido por usuários autenticados.
-- IDs de texto estáveis (ex.: 'ja.l1.u1.3') porque o conteúdo é versionado em /content.

create table public.languages (
  code text primary key check (code in ('ja', 'ko')),
  name jsonb not null default '{}'::jsonb
);

insert into public.languages (code, name) values
  ('ja', '{"pt-BR":"Japonês"}'),
  ('ko', '{"pt-BR":"Coreano"}');

create table public.curriculum_versions (
  id text primary key,
  language text not null references public.languages(code),
  version integer not null check (version > 0),
  published_at timestamptz not null default now(),
  notes text,
  unique (language, version)
);

create table public.levels (
  id text primary key,
  language text not null references public.languages(code),
  position integer not null,
  title jsonb not null,
  can_do jsonb not null default '{}'::jsonb,
  exam_refs text[] not null default '{}',
  unique (language, position)
);

create table public.units (
  id text primary key,
  level_id text not null references public.levels(id) on delete cascade,
  position integer not null,
  title jsonb not null,
  can_do jsonb not null default '{}'::jsonb,
  theme text,
  unique (level_id, position)
);

create table public.lessons (
  id text primary key,
  unit_id text not null references public.units(id) on delete cascade,
  position integer not null,
  version integer not null default 1,
  can_do jsonb not null,
  prerequisites text[] not null default '{}',
  blocks jsonb not null,
  unique (unit_id, position)
);

create table public.learning_items (
  id text primary key,
  language text not null references public.languages(code),
  kind text not null check (kind in ('kana', 'jamo', 'kanji', 'word', 'phrase', 'grammar_point')),
  fields jsonb not null,
  level integer not null,
  exam_tags text[] not null default '{}',
  reviewed_by text,
  reviewed_at timestamptz
);

create table public.characters (
  id text primary key,
  language text not null references public.languages(code),
  char text not null,
  kind text not null check (kind in ('hiragana', 'katakana', 'kanji', 'jamo')),
  strokes_svg text,
  readings jsonb not null default '{}'::jsonb,
  mnemonic jsonb not null default '{}'::jsonb,
  item_id text references public.learning_items(id) on delete set null
);

create table public.grammar_points (
  id text primary key,
  language text not null references public.languages(code),
  title jsonb not null,
  structure text not null,
  explanation jsonb not null,
  common_errors jsonb not null default '[]'::jsonb,
  examples jsonb not null default '[]'::jsonb,
  item_id text references public.learning_items(id) on delete set null
);

create table public.exercises (
  id text primary key,
  lesson_id text not null references public.lessons(id) on delete cascade,
  position integer not null,
  type text not null,
  payload jsonb not null,
  targets jsonb not null default '[]'::jsonb,
  unique (lesson_id, position)
);

-- Gabarito separado: nenhuma política para usuários, só o servidor (service role) lê.
create table public.exercise_answer_keys (
  exercise_id text primary key references public.exercises(id) on delete cascade,
  answer_key jsonb not null
);

create table public.immersion_texts (
  id text primary key,
  language text not null references public.languages(code),
  level integer not null,
  title jsonb not null,
  body jsonb not null,
  license text not null
);
