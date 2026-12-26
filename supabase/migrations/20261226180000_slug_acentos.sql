-- Alguns teclados e textos colados guardam "á" como "a" + acento. Sem juntar os
-- dois primeiro, o link ficava "ma-scara" em vez de "mascara".
create or replace function private.criar_slug() returns trigger
language plpgsql set search_path = ''
as $$
declare
  base text;
  candidato text;
  n integer := 1;
begin
  base := translate(lower(normalize(new.nome || ' ' || new.volume, nfc)),
    'áàâãäéèêëíìîïóòôõöúùûüçñ', 'aaaaaeeeeiiiiooooouuuucn');
  base := btrim(left(btrim(regexp_replace(base, '[^a-z0-9]+', '-', 'g'), '-'), 80), '-');
  if base = '' then base := 'produto'; end if;
  candidato := base;
  while exists (select 1 from public.produtos where slug = candidato) loop
    n := n + 1;
    candidato := base || '-' || n;
  end loop;
  new.slug := candidato;
  return new;
end;
$$;
