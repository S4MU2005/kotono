-- Idioma das explicações (gramática, feedback, traduções), separado do idioma da interface.
-- null = acompanha o idioma da interface.
alter table public.profiles
  add column instruction_locale text check (instruction_locale in ('pt-BR', 'en'));
