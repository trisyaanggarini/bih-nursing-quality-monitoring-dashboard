create table if not exists public.nursing_portfolios (
  user_id uuid primary key references auth.users(id) on delete cascade,
  content jsonb not null default '{}'::jsonb
    check (jsonb_typeof(content) = 'object'),
  updated_at timestamptz not null default now()
);

alter table public.nursing_portfolios enable row level security;
revoke all on table public.nursing_portfolios from anon, authenticated;
grant select, insert, update on table public.nursing_portfolios to authenticated;

drop policy if exists "Users can read own nursing portfolio" on public.nursing_portfolios;
create policy "Users can read own nursing portfolio"
  on public.nursing_portfolios for select to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "Users can create own nursing portfolio" on public.nursing_portfolios;
create policy "Users can create own nursing portfolio"
  on public.nursing_portfolios for insert to authenticated
  with check (user_id = (select auth.uid()));

drop policy if exists "Users can update own nursing portfolio" on public.nursing_portfolios;
create policy "Users can update own nursing portfolio"
  on public.nursing_portfolios for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));