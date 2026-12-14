-- VAULT initial schema. Apply in Supabase SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.households (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  owner_id uuid not null references auth.users(id) on delete cascade,
  base_currency text not null default 'EGP' check (base_currency in ('EGP','USD','EUR','SAR','AED','GBP')),
  created_at timestamptz not null default now()
);
create table if not exists public.household_members (
  household_id uuid not null references public.households(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'member' check (role in ('owner','admin','member','viewer')),
  created_at timestamptz not null default now(),
  primary key (household_id,user_id)
);
create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  created_by uuid not null references auth.users(id),
  title text not null,
  amount numeric(18,2) not null check (amount > 0),
  currency text not null check (currency in ('EGP','USD','EUR','SAR','AED','GBP')),
  kind text not null check (kind in ('income','expense','transfer')),
  category text not null default 'أخرى',
  transaction_date date not null default current_date,
  member_label text,
  note text,
  exchange_rate_to_base numeric(20,8),
  created_at timestamptz not null default now()
);
create table if not exists public.budgets (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  category text not null default 'عام',
  amount numeric(18,2) not null check (amount >= 0),
  currency text not null,
  period text not null check (period in ('weekly','monthly')),
  starts_on date not null,
  created_at timestamptz not null default now()
);
create table if not exists public.savings_goals (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  title text not null,
  target_amount numeric(18,2) not null check (target_amount > 0),
  current_amount numeric(18,2) not null default 0 check (current_amount >= 0),
  currency text not null,
  target_date date,
  created_at timestamptz not null default now()
);

create or replace function public.is_household_member(hid uuid)
returns boolean language sql stable security definer set search_path = public
as $$ select exists(select 1 from public.household_members m where m.household_id=hid and m.user_id=auth.uid()) $$;

alter table public.households enable row level security;
alter table public.household_members enable row level security;
alter table public.transactions enable row level security;
alter table public.budgets enable row level security;
alter table public.savings_goals enable row level security;

create policy "members can view households" on public.households for select using (public.is_household_member(id));
create policy "authenticated users can create household" on public.households for insert with check (auth.uid()=owner_id);
create policy "owners can update household" on public.households for update using (owner_id=auth.uid());
create policy "members can view members" on public.household_members for select using (public.is_household_member(household_id));
create policy "owner can add self as member" on public.household_members for insert with check (
  user_id=auth.uid() and exists(select 1 from public.households h where h.id=household_id and h.owner_id=auth.uid())
);
create policy "members can read transactions" on public.transactions for select using (public.is_household_member(household_id));
create policy "members can add transactions" on public.transactions for insert with check (public.is_household_member(household_id) and created_by=auth.uid());
create policy "members can update transactions" on public.transactions for update using (public.is_household_member(household_id));
create policy "members can delete transactions" on public.transactions for delete using (public.is_household_member(household_id));
create policy "members can read budgets" on public.budgets for select using (public.is_household_member(household_id));
create policy "members can manage budgets" on public.budgets for all using (public.is_household_member(household_id)) with check (public.is_household_member(household_id));
create policy "members can read goals" on public.savings_goals for select using (public.is_household_member(household_id));
create policy "members can manage goals" on public.savings_goals for all using (public.is_household_member(household_id)) with check (public.is_household_member(household_id));
