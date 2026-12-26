-- Tabelas, regras de integridade e permissões (RLS) da loja.

create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

-- ---------------------------------------------------------------- admins
create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  criado timestamptz not null default now()
);

-- Só quem está em `admins` gere a loja. Ter login não chega.
create function private.is_admin() returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()));
$$;
revoke all on function private.is_admin() from public;
grant execute on function private.is_admin() to authenticated;

-- -------------------------------------------------------------- produtos
create table public.produtos (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  nome text not null check (char_length(btrim(nome)) between 1 and 120),
  linha text not null default '' check (char_length(linha) <= 80),
  tipo text not null default 'Outro' check (tipo in (
    'Shampoo', 'Condicionador', 'Máscara', 'Leave-in', 'Spray', 'Sérum', 'Óleo', 'Kit', 'Outro')),
  volume text not null default '' check (char_length(volume) <= 40),
  preco numeric(10, 2) check (preco > 0),
  preco_promo numeric(10, 2) check (preco_promo > 0),
  stock integer not null default 0 check (stock >= 0),
  minimo integer not null default 2 check (minimo >= 0),
  descricao text not null default '' check (char_length(descricao) <= 4000),
  indicado text not null default '' check (char_length(indicado) <= 2000),
  modo_uso text not null default '' check (char_length(modo_uso) <= 4000),
  foto text check (char_length(foto) <= 200),
  destaque boolean not null default false,
  ativo boolean not null default false,
  criado timestamptz not null default now(),
  constraint produtos_visivel_com_preco check (not ativo or preco is not null),
  constraint produtos_promo_menor check (
    preco_promo is null or (preco is not null and preco_promo < preco))
);

-- O link do produto é criado uma vez e não muda com o nome: os links já
-- partilhados continuam a funcionar.
create function private.criar_slug() returns trigger
language plpgsql set search_path = ''
as $$
declare
  base text;
  candidato text;
  n integer := 1;
begin
  base := translate(lower(new.nome || ' ' || new.volume),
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
create trigger produtos_slug before insert on public.produtos
  for each row execute function private.criar_slug();

-- --------------------------------------------------------------- pedidos
create table public.pedidos (
  id uuid primary key default gen_random_uuid(),
  codigo text not null unique check (codigo ~ '^MH-[2-9A-HJ-NP-Z]{5}$'),
  cliente text not null check (char_length(cliente) between 1 and 80),
  nota text not null default '' check (char_length(nota) <= 500),
  -- [{produto_id, nome, linha, volume, preco, quantidade, subtotal}]
  itens jsonb not null check (jsonb_typeof(itens) = 'array'),
  total numeric(10, 2) not null check (total >= 0),
  -- Total que a cliente viu na mensagem. Se diferir de `total`, a gestão avisa.
  total_mensagem numeric(10, 2),
  estado text not null default 'pendente'
    check (estado in ('pendente', 'confirmado', 'levantado', 'cancelado')),
  criado timestamptz not null default now()
);
create index pedidos_estado_criado on public.pedidos (estado, criado desc);
create index pedidos_criado on public.pedidos (criado desc);

-- ------------------------------------------- limite de pedidos em excesso
create table private.tentativas (
  origem text not null,
  criado timestamptz not null default now()
);
create index tentativas_criado on private.tentativas (criado);

-- Sal aleatório, para não guardar endereços IP legíveis.
create table private.sal (
  unico boolean primary key default true check (unico),
  valor text not null default gen_random_uuid()::text || gen_random_uuid()::text
);
insert into private.sal default values;

-- ------------------------------------------------------- permissões e RLS
alter table public.admins enable row level security;
alter table public.produtos enable row level security;
alter table public.pedidos enable row level security;
alter table private.tentativas enable row level security;
alter table private.sal enable row level security;

revoke all on public.admins, public.produtos, public.pedidos from public, anon, authenticated;

grant select on public.admins to authenticated;
create policy "Cada pessoa vê só a sua linha" on public.admins
  for select to authenticated using (user_id = (select auth.uid()));

grant select on public.produtos to anon, authenticated;
grant insert (nome, linha, tipo, volume, preco, preco_promo, stock, minimo,
  descricao, indicado, modo_uso, foto, destaque, ativo) on public.produtos to authenticated;
-- `stock` fica de fora: só muda através das funções atómicas. Assim, guardar
-- os outros campos nunca apaga uma alteração de stock feita entretanto.
grant update (nome, linha, tipo, volume, preco, preco_promo, minimo,
  descricao, indicado, modo_uso, foto, destaque, ativo) on public.produtos to authenticated;
grant delete on public.produtos to authenticated;

create policy "Todos leem produtos ativos" on public.produtos
  for select to anon, authenticated using (ativo);
create policy "Admins leem todos os produtos" on public.produtos
  for select to authenticated using ((select private.is_admin()));
create policy "Admins criam produtos" on public.produtos
  for insert to authenticated with check ((select private.is_admin()));
create policy "Admins editam produtos" on public.produtos
  for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Admins apagam produtos" on public.produtos
  for delete to authenticated using ((select private.is_admin()));

-- Pedidos: ninguém escreve diretamente, nem os admins.
grant select on public.pedidos to authenticated;
create policy "Admins leem pedidos" on public.pedidos
  for select to authenticated using ((select private.is_admin()));
