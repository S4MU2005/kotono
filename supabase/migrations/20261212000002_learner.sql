-- Dados do aluno. Toda linha pertence a um usuário e some em cascata quando a conta é apagada.

create table public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text check (char_length(display_name) <= 60),
  ui_locale text not null default 'pt-BR',
  created_at timestamptz not null default now()
);

create table public.learning_profiles (
  user_id uuid not null references auth.users(id) on delete cascade,
  language text not null references public.languages(code),
  goal text,
  motivations text[] not null default '{}',
  daily_minutes integer not null check (daily_minutes between 5 and 180),
  support_language text not null default 'pt-BR',
  self_level text,
  placement_result jsonb,
  created_at timestamptz not null default now(),
  primary key (user_id, language)
);

create table public.enrollments (
  user_id uuid not null references auth.users(id) on delete cascade,
  language text not null references public.languages(code),
  curriculum_version text not null references public.curriculum_versions(id),
  started_at timestamptz not null default now(),
  primary key (user_id, language)
);

create table public.lesson_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id text not null references public.lessons(id) on delete cascade,
  status text not null check (status in ('not_started', 'in_progress', 'completed', 'mastered')),
  current_block integer not null default 0,
  completed_at timestamptz,
  mastered_by_test boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);

create table public.study_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('lesson', 'review', 'practice', 'placement')),
  started_at timestamptz not null default now(),
  ended_at timestamptz
);

create table public.attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  session_id uuid references public.study_sessions(id) on delete set null,
  exercise_id text not null references public.exercises(id) on delete cascade,
  answer jsonb not null,
  correct boolean not null,
  score real not null check (score between 0 and 1),
  time_ms integer not null check (time_ms >= 0),
  hints_used integer not null default 0 check (hints_used >= 0),
  confidence text check (confidence in ('sure', 'guess')),
  created_at timestamptz not null default now()
);
create index attempts_user_created_idx on public.attempts (user_id, created_at desc);

create table public.error_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  attempt_id uuid not null references public.attempts(id) on delete cascade,
  item_id text references public.learning_items(id) on delete cascade,
  tag text not null,
  created_at timestamptz not null default now()
);
create index error_events_user_tag_idx on public.error_events (user_id, tag, created_at desc);

create table public.memory_states (
  user_id uuid not null references auth.users(id) on delete cascade,
  item_id text not null references public.learning_items(id) on delete cascade,
  facet text not null check (facet in ('meaning_recognition', 'meaning_recall', 'reading', 'listening', 'writing', 'usage')),
  card jsonb not null,
  due_at timestamptz not null,
  stability real,
  difficulty real,
  state text,
  updated_at timestamptz not null default now(),
  primary key (user_id, item_id, facet)
);
create index memory_states_user_due_idx on public.memory_states (user_id, due_at);

create table public.review_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  item_id text not null references public.learning_items(id) on delete cascade,
  facet text not null,
  grade text not null check (grade in ('again', 'hard', 'good', 'easy')),
  revlog jsonb not null,
  reviewed_at timestamptz not null default now()
);
create index review_logs_user_reviewed_idx on public.review_logs (user_id, reviewed_at desc);

create table public.vocab_saves (
  user_id uuid not null references auth.users(id) on delete cascade,
  item_id text not null references public.learning_items(id) on delete cascade,
  source text not null check (source in ('lesson', 'conversation', 'immersion')),
  saved_at timestamptz not null default now(),
  primary key (user_id, item_id)
);

-- Estrutura para a fase do professor de IA (sem uso no MVP).
create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  language text not null references public.languages(code),
  mode text not null,
  created_at timestamptz not null default now()
);

create table public.conversation_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('user', 'tutor')),
  content text not null,
  created_at timestamptz not null default now()
);
