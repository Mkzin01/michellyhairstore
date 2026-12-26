-- Nota de 1 a 5 estrelas, de meia em meia, escolhida na gestão a partir do que
-- as clientes dizem. Sem nota, a loja não mostra estrelas.
alter table public.produtos add column avaliacao numeric(2, 1)
  constraint produtos_avaliacao check (avaliacao between 1 and 5 and avaliacao * 2 = trunc(avaliacao * 2));

grant insert (avaliacao), update (avaliacao) on public.produtos to authenticated;
