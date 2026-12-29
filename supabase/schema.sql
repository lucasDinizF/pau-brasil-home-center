-- =====================================================================
-- Pau Brasil Home Center - banco de dados
--
-- Como usar: painel do Supabase > SQL Editor > New query, cole TODO este
-- arquivo e clique em "Run". Pode ser executado mais de uma vez: ele não
-- apaga produtos, categorias nem fotos.
-- =====================================================================

begin;

-- ---------------------------------------------------------------------
-- 1. TABELAS
-- ---------------------------------------------------------------------

-- Quem pode usar o /admin. Ter login não basta: precisa estar aqui.
create table if not exists public.administradores (
  user_id   uuid primary key references auth.users (id) on delete cascade,
  criado_em timestamptz not null default now()
);

create table if not exists public.categorias (
  id        uuid primary key default gen_random_uuid(),
  nome      text not null check (char_length(btrim(nome)) between 2 and 60),
  slug      text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  icone     text not null default 'caixa' check (char_length(icone) <= 40),
  ordem     integer not null default 0,
  criado_em timestamptz not null default now()
);

create table if not exists public.produtos (
  id            uuid primary key default gen_random_uuid(),
  -- "restrict" impede excluir uma categoria que tenha produtos.
  categoria_id  uuid not null references public.categorias (id) on delete restrict,
  nome          text not null check (char_length(btrim(nome)) between 2 and 120),
  slug          text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  descricao     text not null default '' check (char_length(descricao) <= 5000),
  medidas       text not null default '' check (char_length(medidas) <= 160),
  unidade       text not null default 'unidade' check (char_length(unidade) between 1 and 30),
  selo          text check (selo in ('sob_medida', 'medida_padrao')),
  destaque      boolean not null default false,
  ativo         boolean not null default true,
  criado_em     timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

-- A foto de menor "ordem" é a principal.
create table if not exists public.fotos (
  id         uuid primary key default gen_random_uuid(),
  produto_id uuid not null references public.produtos (id) on delete cascade,
  caminho    text not null unique check (char_length(caminho) <= 200),
  ordem      integer not null default 0,
  criado_em  timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 2. ÍNDICES
-- ---------------------------------------------------------------------
create unique index if not exists categorias_nome_unico on public.categorias (lower(nome));
create index if not exists categorias_ordem_idx on public.categorias (ordem, nome);
create index if not exists produtos_categoria_idx on public.produtos (categoria_id);
create index if not exists produtos_ativos_idx on public.produtos (nome) where ativo;
create index if not exists fotos_produto_idx on public.fotos (produto_id, ordem);

-- ---------------------------------------------------------------------
-- 3. FUNÇÕES
-- ---------------------------------------------------------------------

-- Fica em um schema separado para não ser exposta pela API.
create schema if not exists private;

create or replace function private.eh_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.administradores where user_id = (select auth.uid())
  );
$$;

revoke all on function private.eh_admin() from public;
grant usage on schema private to anon, authenticated, service_role;
grant execute on function private.eh_admin() to anon, authenticated, service_role;

create or replace function private.marcar_atualizacao()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.atualizado_em := now();
  return new;
end;
$$;

drop trigger if exists produtos_atualizacao on public.produtos;
create trigger produtos_atualizacao
  before update on public.produtos
  for each row execute function private.marcar_atualizacao();

-- Salva o produto e suas fotos de uma vez só: ou grava tudo, ou nada.
-- Usa as permissões de quem chama, então a RLS abaixo continua valendo.
create or replace function public.salvar_produto(p_id uuid, p_dados jsonb, p_fotos text[])
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if not private.eh_admin() then
    raise exception 'Acesso negado' using errcode = '42501';
  end if;

  insert into public.produtos as p
    (id, categoria_id, nome, slug, descricao, medidas, unidade, selo, destaque, ativo)
  values (
    p_id,
    (p_dados ->> 'categoria_id')::uuid,
    p_dados ->> 'nome',
    p_dados ->> 'slug',
    p_dados ->> 'descricao',
    p_dados ->> 'medidas',
    p_dados ->> 'unidade',
    p_dados ->> 'selo',
    (p_dados ->> 'destaque')::boolean,
    (p_dados ->> 'ativo')::boolean
  )
  on conflict (id) do update set
    categoria_id = excluded.categoria_id,
    nome         = excluded.nome,
    slug         = excluded.slug,
    descricao    = excluded.descricao,
    medidas      = excluded.medidas,
    unidade      = excluded.unidade,
    selo         = excluded.selo,
    destaque     = excluded.destaque,
    ativo        = excluded.ativo;

  delete from public.fotos
   where produto_id = p_id and caminho <> all (p_fotos);

  insert into public.fotos (produto_id, caminho, ordem)
  select p_id, f.caminho, f.posicao - 1
    from unnest(p_fotos) with ordinality as f (caminho, posicao)
  on conflict (caminho) do update set ordem = excluded.ordem;
end;
$$;

revoke all on function public.salvar_produto(uuid, jsonb, text[]) from public, anon;
grant execute on function public.salvar_produto(uuid, jsonb, text[]) to authenticated;

-- ---------------------------------------------------------------------
-- 4. PERMISSÕES E SEGURANÇA (RLS)
-- ---------------------------------------------------------------------
alter table public.administradores enable row level security;
alter table public.categorias      enable row level security;
alter table public.produtos        enable row level security;
alter table public.fotos           enable row level security;

revoke all on public.administradores, public.categorias, public.produtos, public.fotos
  from anon, authenticated;

grant select on public.categorias, public.produtos, public.fotos to anon, authenticated;
grant insert, update, delete on public.categorias, public.produtos, public.fotos to authenticated;
grant select on public.administradores to authenticated;
grant all on public.administradores, public.categorias, public.produtos, public.fotos to service_role;

-- Administradores: cada pessoa só consulta a própria linha. Ninguém se
-- cadastra pela API: isso é feito apenas pelo painel do Supabase.
drop policy if exists "ver o proprio registro" on public.administradores;
create policy "ver o proprio registro" on public.administradores
  for select to authenticated using (user_id = (select auth.uid()));

-- Categorias
drop policy if exists "todos leem categorias" on public.categorias;
create policy "todos leem categorias" on public.categorias
  for select to anon, authenticated using (true);

drop policy if exists "admin cria categorias" on public.categorias;
create policy "admin cria categorias" on public.categorias
  for insert to authenticated with check ((select private.eh_admin()));

drop policy if exists "admin edita categorias" on public.categorias;
create policy "admin edita categorias" on public.categorias
  for update to authenticated
  using ((select private.eh_admin())) with check ((select private.eh_admin()));

drop policy if exists "admin exclui categorias" on public.categorias;
create policy "admin exclui categorias" on public.categorias
  for delete to authenticated using ((select private.eh_admin()));

-- Produtos
drop policy if exists "todos leem produtos ativos" on public.produtos;
create policy "todos leem produtos ativos" on public.produtos
  for select to anon, authenticated using (ativo or (select private.eh_admin()));

drop policy if exists "admin cria produtos" on public.produtos;
create policy "admin cria produtos" on public.produtos
  for insert to authenticated with check ((select private.eh_admin()));

drop policy if exists "admin edita produtos" on public.produtos;
create policy "admin edita produtos" on public.produtos
  for update to authenticated
  using ((select private.eh_admin())) with check ((select private.eh_admin()));

drop policy if exists "admin exclui produtos" on public.produtos;
create policy "admin exclui produtos" on public.produtos
  for delete to authenticated using ((select private.eh_admin()));

-- Fotos: visíveis só quando o produto delas é visível.
drop policy if exists "todos leem fotos de produtos ativos" on public.fotos;
create policy "todos leem fotos de produtos ativos" on public.fotos
  for select to anon, authenticated using (
    (select private.eh_admin())
    or exists (select 1 from public.produtos p where p.id = produto_id and p.ativo)
  );

drop policy if exists "admin cria fotos" on public.fotos;
create policy "admin cria fotos" on public.fotos
  for insert to authenticated with check ((select private.eh_admin()));

drop policy if exists "admin edita fotos" on public.fotos;
create policy "admin edita fotos" on public.fotos
  for update to authenticated
  using ((select private.eh_admin())) with check ((select private.eh_admin()));

drop policy if exists "admin exclui fotos" on public.fotos;
create policy "admin exclui fotos" on public.fotos
  for delete to authenticated using ((select private.eh_admin()));

-- ---------------------------------------------------------------------
-- 5. ARMAZENAMENTO DAS IMAGENS (Storage)
-- ---------------------------------------------------------------------

-- Bucket público para leitura pelo endereço do arquivo: até 5 MB por foto,
-- somente JPG, PNG e WebP.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('produtos', 'produtos', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set
  public             = excluded.public,
  file_size_limit    = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Só administradores listam, enviam, trocam e apagam arquivos.
drop policy if exists "admin lista imagens" on storage.objects;
create policy "admin lista imagens" on storage.objects
  for select to authenticated
  using (bucket_id = 'produtos' and (select private.eh_admin()));

drop policy if exists "admin envia imagens" on storage.objects;
create policy "admin envia imagens" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'produtos' and (select private.eh_admin()));

drop policy if exists "admin troca imagens" on storage.objects;
create policy "admin troca imagens" on storage.objects
  for update to authenticated
  using (bucket_id = 'produtos' and (select private.eh_admin()))
  with check (bucket_id = 'produtos' and (select private.eh_admin()));

drop policy if exists "admin apaga imagens" on storage.objects;
create policy "admin apaga imagens" on storage.objects
  for delete to authenticated
  using (bucket_id = 'produtos' and (select private.eh_admin()));

-- ---------------------------------------------------------------------
-- 6. CATEGORIAS INICIAIS (só se ainda não houver nenhuma)
-- ---------------------------------------------------------------------
insert into public.categorias (nome, slug, icone, ordem)
select v.nome, v.slug, v.icone, v.ordem
  from (values
    ('Madeiras',    'madeiras',    'madeira',    1),
    ('Chapas',      'chapas',      'chapa',      2),
    ('Portas',      'portas',      'porta',      3),
    ('Janelas',     'janelas',     'janela',     4),
    ('Telhado',     'telhado',     'telhado',    5),
    ('Ferragens',   'ferragens',   'ferragem',   6),
    ('Acabamentos', 'acabamentos', 'acabamento', 7),
    ('Vedação',     'vedacao',     'vedacao',    8)
  ) as v (nome, slug, icone, ordem)
 where not exists (select 1 from public.categorias);

commit;
