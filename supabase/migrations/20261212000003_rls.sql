-- Privilégios e RLS. Não confiar nos privilégios padrão do Supabase: tudo explícito.

-- Visitante anônimo não acessa nada do schema public.
revoke all on all tables in schema public from anon;

-- Conteúdo: leitura para autenticados, escrita só para o service role.
do $$
declare t text;
begin
  foreach t in array array[
    'languages', 'curriculum_versions', 'levels', 'units', 'lessons',
    'learning_items', 'characters', 'grammar_points', 'exercises', 'immersion_texts'
  ] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from authenticated', t);
    execute format('grant select on public.%I to authenticated', t);
    execute format('create policy %I on public.%I for select to authenticated using (true)', t || '_read', t);
  end loop;
end $$;

-- Gabarito: RLS ligada, nenhuma política, nenhum privilégio para usuários.
alter table public.exercise_answer_keys enable row level security;
revoke all on public.exercise_answer_keys from anon, authenticated;

-- Dados do aluno: cada um só vê e altera as próprias linhas.
do $$
declare t text;
begin
  foreach t in array array[
    'profiles', 'learning_profiles', 'enrollments', 'lesson_progress', 'study_sessions',
    'attempts', 'error_events', 'memory_states', 'review_logs', 'vocab_saves',
    'conversations', 'conversation_messages'
  ] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from authenticated', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format(
      'create policy %I on public.%I for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()))',
      t || '_own', t
    );
  end loop;
end $$;
