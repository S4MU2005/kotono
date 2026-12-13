-- Trilha por objetivo (viagem, cultura e amizades, estudos e exames), por idioma estudado.
alter table public.learning_profiles
  add column track text not null default 'culture' check (track in ('travel', 'culture', 'study'));
