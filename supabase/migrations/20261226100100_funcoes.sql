-- Funções atómicas de pedidos e stock.
-- As mensagens com código P0001 são escritas para serem mostradas a pessoas.

create function private.exigir_admin() returns void
language plpgsql stable security definer set search_path = ''
as $$
begin
  if not private.is_admin() then
    raise exception 'Sem permissão para esta ação.' using errcode = '42501';
  end if;
end;
$$;
revoke all on function private.exigir_admin() from public;

-- ---------------------------------------------------------- pedido público
create function public.criar_pedido(
  p_codigo text,
  p_cliente text,
  p_itens jsonb,
  p_nota text default '',
  p_total_mensagem numeric default null
) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v_cliente text := btrim(regexp_replace(coalesce(p_cliente, ''), '\s+', ' ', 'g'));
  v_nota text := btrim(coalesce(p_nota, ''));
  v_cabecalhos json := nullif(current_setting('request.headers', true), '')::json;
  v_origem text;
  v_item jsonb;
  v_produto public.produtos;
  v_quantidade integer;
  v_preco numeric(10, 2);
  v_vistos uuid[] := '{}';
  v_itens jsonb := '[]';
  v_total numeric := 0;
begin
  if p_codigo is null or p_codigo !~ '^MH-[2-9A-HJ-NP-Z]{5}$' then
    raise exception 'Código de pedido inválido.';
  end if;
  if char_length(v_cliente) not between 1 and 80 then
    raise exception 'Indica o teu nome (até 80 letras).';
  end if;
  if char_length(v_nota) > 500 then
    raise exception 'A nota é demasiado longa (máximo 500 letras).';
  end if;
  if p_itens is null or jsonb_typeof(p_itens) <> 'array'
    or jsonb_array_length(p_itens) not between 1 and 30 then
    raise exception 'O pedido tem de ter entre 1 e 30 produtos.';
  end if;

  -- Um pedido de cada vez, para o limite não ser contornado em simultâneo.
  perform pg_advisory_xact_lock(hashtext('criar_pedido'));

  -- Repetir o mesmo envio (rede instável) não cria um pedido duplicado.
  if exists (select 1 from public.pedidos where codigo = p_codigo) then
    return;
  end if;

  v_origem := coalesce(
    v_cabecalhos ->> 'cf-connecting-ip',
    btrim(split_part(v_cabecalhos ->> 'x-forwarded-for', ',', 1)),
    'desconhecida');
  select encode(sha256(convert_to(valor || v_origem, 'UTF8')), 'hex')
    into v_origem from private.sal;

  delete from private.tentativas where criado < now() - interval '1 day';
  if (select count(*) from private.tentativas
      where origem = v_origem and criado > now() - interval '10 minutes') >= 8
    or (select count(*) from private.tentativas
      where criado > now() - interval '1 hour') >= 100 then
    raise exception 'Demasiados pedidos seguidos. Tenta daqui a uns minutos.';
  end if;
  insert into private.tentativas (origem) values (v_origem);

  for v_item in select value from jsonb_array_elements(p_itens) loop
    if jsonb_typeof(v_item) <> 'object'
      or coalesce(v_item ->> 'id', '')
        !~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
      or coalesce(v_item ->> 'quantidade', '') !~ '^[0-9]{1,2}$' then
      raise exception 'Pedido inválido.';
    end if;
    v_quantidade := (v_item ->> 'quantidade')::integer;
    if v_quantidade not between 1 and 10 then
      raise exception 'Podes pedir entre 1 e 10 unidades de cada produto.';
    end if;

    select * into v_produto from public.produtos
      where id = (v_item ->> 'id')::uuid and ativo;
    if not found then
      raise exception 'Um dos produtos já não está disponível.';
    end if;
    if v_produto.id = any (v_vistos) then
      raise exception 'Pedido inválido: produto repetido.';
    end if;
    v_vistos := v_vistos || v_produto.id;
    if v_produto.stock < v_quantidade then
      raise exception 'Já não há stock suficiente de %.', v_produto.nome;
    end if;

    v_preco := coalesce(v_produto.preco_promo, v_produto.preco);
    v_total := v_total + v_preco * v_quantidade;
    v_itens := v_itens || jsonb_build_object(
      'produto_id', v_produto.id,
      'nome', v_produto.nome,
      'linha', v_produto.linha,
      'volume', v_produto.volume,
      'preco', v_preco,
      'quantidade', v_quantidade,
      'subtotal', v_preco * v_quantidade);
  end loop;

  if p_total_mensagem is not null and p_total_mensagem not between 0 and 99999999 then
    raise exception 'Pedido inválido.';
  end if;

  insert into public.pedidos (codigo, cliente, nota, itens, total, total_mensagem)
  values (p_codigo, v_cliente, v_nota, v_itens, v_total, p_total_mensagem);
end;
$$;

-- -------------------------------------------------------- estado do pedido
-- pendente -> confirmado (desconta) | cancelado
-- confirmado -> levantado | cancelado (devolve)
-- levantado -> cancelado (devolve)
create function public.mudar_estado_pedido(p_id uuid, p_estado text) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v_pedido public.pedidos;
  v_falta text;
begin
  perform private.exigir_admin();

  select * into v_pedido from public.pedidos where id = p_id for update;
  if not found then
    raise exception 'Este pedido já não existe.';
  end if;

  if not coalesce((v_pedido.estado, p_estado) in (
    ('pendente', 'confirmado'), ('pendente', 'cancelado'),
    ('confirmado', 'levantado'), ('confirmado', 'cancelado'),
    ('levantado', 'cancelado')), false) then
    raise exception 'O pedido % já tinha sido alterado. Atualiza a página.', v_pedido.codigo;
  end if;

  -- Bloqueia os produtos sempre pela mesma ordem, para dois pedidos
  -- confirmados ao mesmo tempo não ficarem à espera um do outro.
  perform 1 from public.produtos
    where id in (select (i ->> 'produto_id')::uuid from jsonb_array_elements(v_pedido.itens) i)
    order by id for update;

  if p_estado = 'confirmado' then
    select string_agg(
        format('%s (pedido: %s, há: %s)',
          concat_ws(' ', i ->> 'nome', nullif(i ->> 'volume', '')),
          i ->> 'quantidade', coalesce(p.stock, 0)), '; ')
      into v_falta
      from jsonb_array_elements(v_pedido.itens) i
      left join public.produtos p on p.id = (i ->> 'produto_id')::uuid
      where coalesce(p.stock, 0) < (i ->> 'quantidade')::integer;
    if v_falta is not null then
      raise exception 'Stock insuficiente. Nada foi descontado. Falta: %.', v_falta;
    end if;
    update public.produtos p set stock = p.stock - (i ->> 'quantidade')::integer
      from jsonb_array_elements(v_pedido.itens) i
      where p.id = (i ->> 'produto_id')::uuid;
  elsif p_estado = 'cancelado' and v_pedido.estado in ('confirmado', 'levantado') then
    update public.produtos p set stock = p.stock + (i ->> 'quantidade')::integer
      from jsonb_array_elements(v_pedido.itens) i
      where p.id = (i ->> 'produto_id')::uuid;
  end if;

  update public.pedidos set estado = p_estado where id = p_id;
end;
$$;

-- ------------------------------------------------------------------ stock
create function public.ajustar_stock(p_id uuid, p_delta integer) returns integer
language plpgsql security definer set search_path = ''
as $$
declare
  v_stock integer;
begin
  perform private.exigir_admin();
  if p_delta is null or p_delta not between -1000 and 1000 then
    raise exception 'Quantidade inválida.';
  end if;
  update public.produtos set stock = stock + p_delta
    where id = p_id and stock + p_delta >= 0
    returning stock into v_stock;
  if not found then
    select stock into v_stock from public.produtos where id = p_id;
    if not found then
      raise exception 'Este produto já não existe.';
    end if;
    raise exception 'O stock não pode ficar negativo (há %).', v_stock;
  end if;
  return v_stock;
end;
$$;

-- Escreve um valor certo, mas só se o stock ainda for o que estava no ecrã.
create function public.definir_stock(p_id uuid, p_esperado integer, p_novo integer)
returns integer
language plpgsql security definer set search_path = ''
as $$
declare
  v_stock integer;
begin
  perform private.exigir_admin();
  if p_novo is null or p_novo not between 0 and 100000 then
    raise exception 'O stock tem de ser um número entre 0 e 100000.';
  end if;
  select stock into v_stock from public.produtos where id = p_id for update;
  if not found then
    raise exception 'Este produto já não existe.';
  end if;
  if v_stock is distinct from p_esperado then
    raise exception 'O stock mudou entretanto: agora há %. Confirma e tenta de novo.', v_stock;
  end if;
  update public.produtos set stock = p_novo where id = p_id;
  return p_novo;
end;
$$;

revoke all on function
  public.criar_pedido(text, text, jsonb, text, numeric),
  public.mudar_estado_pedido(uuid, text),
  public.ajustar_stock(uuid, integer),
  public.definir_stock(uuid, integer, integer)
  from public, anon, authenticated;
grant execute on function public.criar_pedido(text, text, jsonb, text, numeric)
  to anon, authenticated;
grant execute on function
  public.mudar_estado_pedido(uuid, text),
  public.ajustar_stock(uuid, integer),
  public.definir_stock(uuid, integer, integer)
  to authenticated;
