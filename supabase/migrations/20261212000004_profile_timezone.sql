-- Fuso do aluno, para contar a sequência de dias e "volta amanhã" no horário dele.
alter table public.profiles
  add column timezone text not null default 'America/Sao_Paulo'
  check (char_length(timezone) between 1 and 64);
