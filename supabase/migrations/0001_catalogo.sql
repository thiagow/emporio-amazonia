-- Catálogo do Empório Amazônia: categorias, produtos, variantes, admins, publicações, RLS e bucket de fotos.

create type public.unidade_medida as enum ('unidade', 'peso', 'volume');

create table public.categorias (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  nome text not null check (length(trim(nome)) > 0),
  ordem int not null default 0,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

create table public.produtos (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  nome text not null check (length(trim(nome)) > 0),
  categoria_id uuid not null references public.categorias(id) on delete restrict,
  fato text not null default '',
  uso text not null default '',
  foto_path text,
  foto_alt text not null default '',
  unidade_medida public.unidade_medida not null default 'unidade',
  passo int,
  quantidade_max int,
  preco_referencia numeric(10,2) check (preco_referencia is null or preco_referencia >= 0),
  publicado boolean not null default false,
  ordem int not null default 0,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  constraint medida_coerente check (
    (unidade_medida = 'unidade' and passo is null and quantidade_max is null and preco_referencia is null)
    or (unidade_medida <> 'unidade' and passo is not null and passo > 0
        and (quantidade_max is null or (quantidade_max >= passo and quantidade_max % passo = 0)))
  )
);
create index produtos_categoria_idx on public.produtos (categoria_id, ordem);

create table public.variantes (
  id uuid primary key default gen_random_uuid(),
  produto_id uuid not null references public.produtos(id) on delete cascade,
  rotulo text not null check (length(trim(rotulo)) > 0),
  preco numeric(10,2) check (preco is null or preco >= 0),
  ordem int not null default 0
);
create index variantes_produto_idx on public.variantes (produto_id, ordem);

create table public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  criado_em timestamptz not null default now()
);

create table public.publicacoes (
  id uuid primary key default gen_random_uuid(),
  pedido_por uuid references auth.users(id) on delete set null,
  pedido_em timestamptz not null default now(),
  status text not null check (status in ('enviado', 'falhou')),
  detalhe text not null default ''
);

-- atualizado_em automático (base do aviso "alterações não publicadas").
create function public.tocar_atualizado_em() returns trigger language plpgsql set search_path = '' as $$
begin new.atualizado_em := now(); return new; end $$;
create trigger categorias_tocar before update on public.categorias for each row execute function public.tocar_atualizado_em();
create trigger produtos_tocar before update on public.produtos for each row execute function public.tocar_atualizado_em();

-- Variante só em produto vendido por unidade; mexer em variante conta como alteração do produto.
create function public.variante_valida() returns trigger language plpgsql set search_path = '' as $$
declare u public.unidade_medida;
begin
  if tg_op <> 'DELETE' then
    select unidade_medida into u from public.produtos where id = new.produto_id;
    if u <> 'unidade' then raise exception 'Variantes só existem em produtos vendidos por unidade'; end if;
  end if;
  update public.produtos set atualizado_em = now() where id = coalesce(new.produto_id, old.produto_id);
  return coalesce(new, old);
end $$;
create trigger variantes_valida after insert or update or delete on public.variantes for each row execute function public.variante_valida();

create function public.is_admin() returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()));
$$;
revoke execute on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

alter table public.categorias enable row level security;
alter table public.produtos enable row level security;
alter table public.variantes enable row level security;
alter table public.admins enable row level security;
alter table public.publicacoes enable row level security;

create policy "leitura publica" on public.categorias for select to anon, authenticated using (true);
create policy "admin grava" on public.categorias for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "leitura publicados" on public.produtos for select to anon, authenticated using (publicado or (select public.is_admin()));
create policy "admin insere" on public.produtos for insert to authenticated with check ((select public.is_admin()));
create policy "admin altera" on public.produtos for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admin apaga" on public.produtos for delete to authenticated using ((select public.is_admin()));

create policy "leitura de publicados" on public.variantes for select to anon, authenticated
  using (exists (select 1 from public.produtos p where p.id = produto_id and (p.publicado or (select public.is_admin()))));
create policy "admin insere" on public.variantes for insert to authenticated with check ((select public.is_admin()));
create policy "admin altera" on public.variantes for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admin apaga" on public.variantes for delete to authenticated using ((select public.is_admin()));

create policy "admin se ve" on public.admins for select to authenticated using (user_id = (select auth.uid()));
create policy "admin le" on public.publicacoes for select to authenticated using ((select public.is_admin()));

-- Fotos: leitura pública pela URL, escrita só de admin.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('produtos', 'produtos', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']);
create policy "admin envia foto" on storage.objects for insert to authenticated with check (bucket_id = 'produtos' and (select public.is_admin()));
create policy "admin troca foto" on storage.objects for update to authenticated using (bucket_id = 'produtos' and (select public.is_admin()));
create policy "admin apaga foto" on storage.objects for delete to authenticated using (bucket_id = 'produtos' and (select public.is_admin()));
create policy "admin lista fotos" on storage.objects for select to authenticated using (bucket_id = 'produtos' and (select public.is_admin()));
