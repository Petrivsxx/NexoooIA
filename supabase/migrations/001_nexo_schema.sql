-- Nexo IA — Schema inicial (Supabase / PostgreSQL)
-- Execute no SQL Editor do Supabase ou via `supabase db push`.

create extension if not exists "pgcrypto";

-- 1. Perfis de usuário vinculados ao auth.users
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null unique,
  full_name text not null default '',
  role text not null default 'member' check (role in ('admin', 'member')),
  plan_name text not null default 'Plano Mensal',
  subscription_status text not null default 'pending' check (
    subscription_status in ('active', 'pending', 'expired', 'canceled', 'refunded', 'chargeback')
  ),
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Eventos de webhook para garantia de idempotência
create table if not exists public.webhook_events (
  id uuid primary key default gen_random_uuid(),
  event_id text not null unique,
  order_id text,
  event_type text not null,
  payload jsonb not null default '{}'::jsonb,
  processed_at timestamptz not null default now()
);

-- 3. Histórico financeiro da Cakto (somente admin)
create table if not exists public.cakto_sales (
  id uuid primary key default gen_random_uuid(),
  order_id text not null unique,
  event_type text not null,
  customer_email text not null,
  customer_name text not null default '',
  product_id text not null,
  product_name text not null,
  amount_cents integer not null default 0,
  status text not null default 'pending' check (
    status in ('paid', 'pending', 'refunded', 'chargeback', 'canceled')
  ),
  days_added integer not null default 0,
  created_at timestamptz not null default now()
);

-- 4. Projetos criados pelos membros
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  name text not null,
  type text not null check (type in ('site', 'app')),
  niche text not null default '',
  city text not null default '',
  primary_color text not null default '#38BDF8',
  secondary_color text not null default '#111827',
  phone text not null default '',
  address text not null default '',
  current_website text not null default '',
  prompt text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Helper para checar se o usuário logado é admin sem recursão infinita em RLS
create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

-- Trigger de updated_at
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists trg_projects_updated_at on public.projects;
create trigger trg_projects_updated_at
  before update on public.projects
  for each row execute function public.set_updated_at();

-- Ativar Row Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.webhook_events enable row level security;
alter table public.cakto_sales enable row level security;
alter table public.projects enable row level security;

-- Políticas de public.profiles (próprio usuário ou admin)
drop policy if exists "profiles_select_own_or_admin" on public.profiles;
create policy "profiles_select_own_or_admin"
  on public.profiles for select
  using (auth.uid() = id or public.is_admin());

drop policy if exists "profiles_update_own_or_admin" on public.profiles;
create policy "profiles_update_own_or_admin"
  on public.profiles for update
  using (auth.uid() = id or public.is_admin())
  with check (
    (auth.uid() = id and role = (select role from public.profiles where id = auth.uid()))
    or public.is_admin()
  );

-- Políticas de public.webhook_events (somente service_role / admin leitura)
drop policy if exists "webhook_events_admin_select" on public.webhook_events;
create policy "webhook_events_admin_select"
  on public.webhook_events for select
  using (public.is_admin());

-- Políticas de public.cakto_sales (somente admin)
drop policy if exists "cakto_sales_admin_select" on public.cakto_sales;
create policy "cakto_sales_admin_select"
  on public.cakto_sales for select
  using (public.is_admin());

drop policy if exists "cakto_sales_admin_manage" on public.cakto_sales;
create policy "cakto_sales_admin_manage"
  on public.cakto_sales for all
  using (public.is_admin())
  with check (public.is_admin());

-- Políticas de public.projects (isolado por user_id; admin pode ler tudo)
drop policy if exists "projects_select_own_or_admin" on public.projects;
create policy "projects_select_own_or_admin"
  on public.projects for select
  using (auth.uid() = user_id or public.is_admin());

drop policy if exists "projects_insert_own" on public.projects;
create policy "projects_insert_own"
  on public.projects for insert
  with check (auth.uid() = user_id);

drop policy if exists "projects_update_own" on public.projects;
create policy "projects_update_own"
  on public.projects for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "projects_delete_own" on public.projects;
create policy "projects_delete_own"
  on public.projects for delete
  using (auth.uid() = user_id);

-- Índices úteis
create index if not exists idx_projects_user_id on public.projects (user_id);
create index if not exists idx_cakto_sales_created_at on public.cakto_sales (created_at desc);
create index if not exists idx_cakto_sales_email on public.cakto_sales (customer_email);
create index if not exists idx_webhook_events_order_id on public.webhook_events (order_id);
