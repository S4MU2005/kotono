-- Missão da unidade: início da rodada, notas por competência e data da aprovação.
-- A tabela já tem RLS (cada aluno só vê e altera as próprias linhas); a coluna herda a política.
alter table public.lesson_progress
  add column mission jsonb;
