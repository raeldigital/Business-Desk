-- ============================================================================
-- BUSINESS DESK (by The Refinery) — PRODUCTION MULTI-TENANT SCHEMA & RLS
-- Hardened for live Supabase Auth + Postgres (Zero localStorage / Zero demo)
-- Compliant with NDPA 2023 & Supabase Postgres Best Practices
-- ============================================================================

create extension if not exists pgcrypto;
create schema if not exists private;

-- ============================================================================
-- 1. CORE TABLES
-- ============================================================================

create table if not exists public.businesses (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete restrict,
  name text not null,
  slug text not null unique,
  industry text not null default 'general'
    check (industry in ('general', 'fashion', 'restaurant', 'salon')),
  currency text not null default 'NGN',
  monthly_sales_target numeric(14,2) not null default 0 check (monthly_sales_target >= 0),
  staff_can_see_money boolean not null default false,
  consultant_access_granted boolean not null default false,
  consultant_user_id uuid references auth.users(id) on delete set null,
  workflow_stages jsonb not null default '[]'::jsonb,
  subscription_tier text not null default 'free'
    check (subscription_tier in ('free', 'growth', 'enterprise')),
  ndpa_consent_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists businesses_owner_idx on public.businesses (owner_id);
create index if not exists businesses_consultant_idx on public.businesses (consultant_user_id);

create table if not exists public.desk_users (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email_or_phone text not null,
  is_platform_admin boolean not null default false,
  is_consultant boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.business_roles (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  role_key text not null check (
    role_key in ('owner', 'manager', 'sales', 'stock', 'production', 'creative', 'consultant')
  ),
  name text not null,
  description text default '',
  is_system boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists business_roles_business_idx on public.business_roles (business_id);

create table if not exists public.memberships (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  user_id uuid not null references public.desk_users(id) on delete cascade,
  role_ids uuid[] not null default '{}',
  status text not null default 'active'
    check (status in ('active', 'invited', 'removed')),
  invited_by uuid references public.desk_users(id) on delete set null,
  invite_accepted_at timestamptz,
  removed_at timestamptz,
  created_at timestamptz not null default now(),
  unique (business_id, user_id)
);

create index if not exists memberships_business_idx on public.memberships (business_id);
create index if not exists memberships_user_idx on public.memberships (user_id);
create index if not exists memberships_active_idx on public.memberships (business_id, user_id)
  where status = 'active';

create table if not exists public.business_invites (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  full_name text not null,
  email_or_phone text not null,
  role_ids uuid[] not null default '{}',
  token text not null unique,
  status text not null default 'pending'
    check (status in ('pending', 'accepted', 'revoked')),
  invited_by uuid references public.desk_users(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists business_invites_business_idx on public.business_invites (business_id);

create table if not exists public.desk_goals (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  title text not null,
  description text default '',
  period_days integer not null default 90,
  start_date date not null default current_date,
  target_date date not null,
  target_amount numeric(14,2),
  created_at timestamptz not null default now()
);

create index if not exists desk_goals_business_idx on public.desk_goals (business_id);

create table if not exists public.desk_projects (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  goal_id uuid references public.desk_goals(id) on delete set null,
  title text not null,
  description text default '',
  phase text not null default 'Phase 1',
  status text not null default 'on_track'
    check (status in ('on_track', 'at_risk', 'off_track', 'completed')),
  due_date date not null,
  created_at timestamptz not null default now()
);

create index if not exists desk_projects_business_idx on public.desk_projects (business_id);
create index if not exists desk_projects_goal_idx on public.desk_projects (goal_id);

create table if not exists public.desk_tasks (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  project_id uuid references public.desk_projects(id) on delete set null,
  title text not null,
  description text,
  owner_id uuid not null references public.desk_users(id) on delete restrict,
  assigned_by uuid references public.desk_users(id) on delete set null,
  due_at timestamptz not null,
  status text not null default 'not_started'
    check (status in ('not_started', 'in_progress', 'submitted', 'done')),
  repeat_rule text not null default 'none'
    check (repeat_rule in ('none', 'daily', 'weekly', 'monthly')),
  sop_guide text,
  proof_note text,
  proof_url text,
  requires_approval boolean not null default false,
  approved_by uuid references public.desk_users(id) on delete set null,
  reschedule_reason text,
  rescheduled_by uuid references public.desk_users(id) on delete set null,
  rescheduled_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists desk_tasks_business_idx on public.desk_tasks (business_id);
create index if not exists desk_tasks_project_idx on public.desk_tasks (project_id);
create index if not exists desk_tasks_owner_idx on public.desk_tasks (owner_id);
create index if not exists desk_tasks_due_idx on public.desk_tasks (business_id, status, due_at);

create table if not exists public.daily_check_ins (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  user_id uuid not null references public.desk_users(id) on delete cascade,
  check_in_date date not null default current_date,
  fulfilled_responsibilities boolean not null,
  met_today_goal boolean not null,
  blocker_note text not null default '',
  actual_tasks_total integer not null default 0,
  actual_tasks_done integer not null default 0,
  created_at timestamptz not null default now(),
  unique (business_id, user_id, check_in_date)
);

create index if not exists daily_check_ins_business_date_idx
  on public.daily_check_ins (business_id, check_in_date desc);
create index if not exists daily_check_ins_user_idx on public.daily_check_ins (user_id);

create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  full_name text not null,
  phone text not null default '',
  email text,
  notes text,
  follow_up_date date,
  created_at timestamptz not null default now()
);

create index if not exists customers_business_idx on public.customers (business_id);

create table if not exists public.desk_orders (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  customer_id uuid references public.customers(id) on delete set null,
  customer_name text not null,
  customer_phone text,
  description text not null,
  stage_id text not null,
  total_amount numeric(14,2) not null check (total_amount >= 0),
  recorded_by uuid references public.desk_users(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists desk_orders_business_idx on public.desk_orders (business_id);
create index if not exists desk_orders_customer_idx on public.desk_orders (customer_id);

create table if not exists public.desk_payments (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  order_id uuid not null references public.desk_orders(id) on delete cascade,
  amount numeric(14,2) not null check (amount > 0),
  method text not null default 'transfer' check (method in ('transfer', 'cash', 'pos', 'online')),
  note text,
  recorded_by uuid references public.desk_users(id) on delete set null,
  paid_at timestamptz not null default now()
);

create index if not exists desk_payments_business_idx on public.desk_payments (business_id);
create index if not exists desk_payments_order_idx on public.desk_payments (order_id);

create table if not exists public.desk_expenses (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  category text not null,
  description text not null,
  amount numeric(14,2) not null check (amount >= 0),
  is_debt boolean not null default false,
  recorded_by uuid references public.desk_users(id) on delete set null,
  spent_at timestamptz not null default now()
);

create index if not exists desk_expenses_business_idx on public.desk_expenses (business_id);

create table if not exists public.stock_items (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  name text not null,
  quantity numeric(14,2) not null default 0,
  unit text not null default 'pcs',
  reorder_level numeric(14,2) not null default 5,
  updated_at timestamptz not null default now()
);

create index if not exists stock_items_business_idx on public.stock_items (business_id);

create table if not exists public.purchases (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  stock_item_id uuid references public.stock_items(id) on delete set null,
  description text not null,
  quantity numeric(14,2) not null default 1,
  total_cost numeric(14,2) not null check (total_cost >= 0),
  receipt_note text,
  recorded_by uuid references public.desk_users(id) on delete set null,
  purchased_at timestamptz not null default now()
);

create index if not exists purchases_business_idx on public.purchases (business_id);

create table if not exists public.meetings (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  title text not null,
  notes_text text not null default '',
  draft_actions jsonb not null default '[]'::jsonb,
  approved_at timestamptz,
  created_by uuid references public.desk_users(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists meetings_business_idx on public.meetings (business_id);

create table if not exists public.lessons (
  id uuid primary key default gen_random_uuid(),
  industry text not null default 'all',
  category text not null default 'leadership'
    check (category in ('industry_skill', 'leadership', 'sales')),
  title text not null,
  summary text not null default '',
  format text not null default 'video' check (format in ('video', 'reading')),
  duration_minutes integer not null default 10,
  content_url text,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.desk_audit_logs (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  actor_id uuid references public.desk_users(id) on delete set null,
  entity_type text not null,
  entity_id uuid not null,
  summary text not null,
  created_at timestamptz not null default now()
);

create index if not exists desk_audit_logs_business_idx
  on public.desk_audit_logs (business_id, created_at desc);

-- ============================================================================
-- 2. PRIVATE RLS HELPERS & INVITE ACCEPTANCE RPC
-- ============================================================================

create or replace function private.is_platform_admin()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.desk_users
     where id = (select auth.uid()) and is_platform_admin = true
  );
$$;

create or replace function private.can_access_business(target_business_id uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select
    (select private.is_platform_admin())
    or exists (
      select 1 from public.businesses b
       where b.id = target_business_id
         and (
           b.owner_id = (select auth.uid())
           or (b.consultant_access_granted = true and b.consultant_user_id = (select auth.uid()))
         )
    )
    or exists (
      select 1 from public.memberships m
       where m.business_id = target_business_id
         and m.user_id = (select auth.uid())
         and m.status = 'active'
    );
$$;

create or replace function private.has_business_role_key(target_business_id uuid, allowed_keys text[])
returns boolean
language sql stable security definer set search_path = ''
as $$
  select
    (select private.is_platform_admin())
    or (
      'owner' = any(allowed_keys)
      and exists (
        select 1 from public.businesses b
         where b.id = target_business_id and b.owner_id = (select auth.uid())
      )
    )
    or exists (
      select 1
        from public.memberships m
        join public.business_roles r on r.id = any(m.role_ids)
       where m.business_id = target_business_id
         and m.user_id = (select auth.uid())
         and m.status = 'active'
         and r.role_key = any(allowed_keys)
    );
$$;

create or replace function private.can_see_money(target_business_id uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select
    (select private.has_business_role_key(target_business_id, array['owner', 'manager', 'sales']))
    or exists (
      select 1 from public.businesses b
       where b.id = target_business_id
         and b.staff_can_see_money = true
         and (select private.can_access_business(target_business_id))
    );
$$;

-- Safe RPC for an authenticated invited worker to redeem an invite code
create or replace function public.accept_business_invite(invite_token text)
returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_inv public.business_invites%rowtype;
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  select * into v_inv
    from public.business_invites
   where upper(token) = upper(trim(invite_token))
     and status = 'pending'
   limit 1;

  if v_inv.id is null then
    raise exception 'Invite code not found or already used';
  end if;

  insert into public.memberships (business_id, user_id, role_ids, status, invited_by, invite_accepted_at)
  values (v_inv.business_id, v_uid, v_inv.role_ids, 'active', v_inv.invited_by, now())
  on conflict (business_id, user_id)
  do update set status = 'active', role_ids = excluded.role_ids, removed_at = null, invite_accepted_at = now();

  update public.business_invites set status = 'accepted' where id = v_inv.id;

  return v_inv.business_id;
end;
$$;

revoke all on schema private from public, anon;
grant usage on schema private to authenticated;
revoke all on all functions in schema private from public, anon;
grant execute on all functions in schema private to authenticated;
revoke all on function public.accept_business_invite(text) from public, anon;
grant execute on function public.accept_business_invite(text) to authenticated;

-- ============================================================================
-- 3. ENABLE RLS & STRICT TENANT POLICIES
-- ============================================================================

alter table public.businesses enable row level security;
alter table public.desk_users enable row level security;
alter table public.business_roles enable row level security;
alter table public.memberships enable row level security;
alter table public.business_invites enable row level security;
alter table public.desk_goals enable row level security;
alter table public.desk_projects enable row level security;
alter table public.desk_tasks enable row level security;
alter table public.daily_check_ins enable row level security;
alter table public.customers enable row level security;
alter table public.desk_orders enable row level security;
alter table public.desk_payments enable row level security;
alter table public.desk_expenses enable row level security;
alter table public.stock_items enable row level security;
alter table public.purchases enable row level security;
alter table public.meetings enable row level security;
alter table public.lessons enable row level security;
alter table public.desk_audit_logs enable row level security;

-- Businesses
create policy "businesses_select" on public.businesses for select to authenticated
  using ((select private.can_access_business(id)));
create policy "businesses_insert" on public.businesses for insert to authenticated
  with check (owner_id = (select auth.uid()));
create policy "businesses_update_owner" on public.businesses for update to authenticated
  using ((select private.has_business_role_key(id, array['owner'])))
  with check ((select private.has_business_role_key(id, array['owner'])));

-- Desk Users (self + teammates in shared businesses + platform admin)
create policy "desk_users_select" on public.desk_users for select to authenticated
  using (
    id = (select auth.uid())
    or (select private.is_platform_admin())
    or exists (
      select 1 from public.memberships m1
      join public.memberships m2 on m1.business_id = m2.business_id
       where m1.user_id = (select auth.uid()) and m1.status = 'active'
         and m2.user_id = desk_users.id
    )
  );
create policy "desk_users_insert_self" on public.desk_users for insert to authenticated
  with check (id = (select auth.uid()));
create policy "desk_users_update_self" on public.desk_users for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- Roles, Memberships & Invites
create policy "roles_tenant" on public.business_roles for all to authenticated
  using ((select private.can_access_business(business_id)))
  with check ((select private.has_business_role_key(business_id, array['owner'])));

create policy "memberships_select" on public.memberships for select to authenticated
  using (user_id = (select auth.uid()) or (select private.can_access_business(business_id)));
create policy "memberships_manage" on public.memberships for all to authenticated
  using ((select private.has_business_role_key(business_id, array['owner', 'manager'])))
  with check ((select private.has_business_role_key(business_id, array['owner', 'manager'])));

create policy "invites_manage" on public.business_invites for all to authenticated
  using ((select private.has_business_role_key(business_id, array['owner', 'manager'])))
  with check ((select private.has_business_role_key(business_id, array['owner', 'manager'])));

-- Goals, Projects, Tasks & Check-Ins
create policy "goals_tenant" on public.desk_goals for all to authenticated
  using ((select private.can_access_business(business_id)))
  with check ((select private.has_business_role_key(business_id, array['owner', 'manager'])));

create policy "projects_tenant" on public.desk_projects for all to authenticated
  using ((select private.can_access_business(business_id)))
  with check ((select private.has_business_role_key(business_id, array['owner', 'manager'])));

create policy "tasks_select" on public.desk_tasks for select to authenticated
  using (
    (owner_id = (select auth.uid()) and (select private.can_access_business(business_id)))
    or (select private.has_business_role_key(business_id, array['owner', 'manager']))
  );
create policy "tasks_write" on public.desk_tasks for all to authenticated
  using ((select private.can_access_business(business_id)))
  with check ((select private.can_access_business(business_id)));

create policy "checkins_tenant" on public.daily_check_ins for all to authenticated
  using (
    (user_id = (select auth.uid()) and (select private.can_access_business(business_id)))
    or (select private.has_business_role_key(business_id, array['owner', 'manager']))
  )
  with check (user_id = (select auth.uid()) and (select private.can_access_business(business_id)));

-- Customers, Orders, Payments, Expenses (Money visibility enforced server-side!)
create policy "customers_tenant" on public.customers for all to authenticated
  using ((select private.can_access_business(business_id)))
  with check ((select private.can_access_business(business_id)));

create policy "orders_select_money" on public.desk_orders for select to authenticated
  using ((select private.can_see_money(business_id)));
create policy "orders_write" on public.desk_orders for all to authenticated
  using ((select private.has_business_role_key(business_id, array['owner', 'manager', 'sales'])))
  with check ((select private.has_business_role_key(business_id, array['owner', 'manager', 'sales'])));

create policy "payments_select_money" on public.desk_payments for select to authenticated
  using ((select private.can_see_money(business_id)));
create policy "payments_write" on public.desk_payments for all to authenticated
  using ((select private.has_business_role_key(business_id, array['owner', 'manager', 'sales'])))
  with check ((select private.has_business_role_key(business_id, array['owner', 'manager', 'sales'])));

create policy "expenses_select_money" on public.desk_expenses for select to authenticated
  using ((select private.can_see_money(business_id)));
create policy "expenses_write" on public.desk_expenses for all to authenticated
  using ((select private.has_business_role_key(business_id, array['owner', 'manager', 'stock'])))
  with check ((select private.has_business_role_key(business_id, array['owner', 'manager', 'stock'])));

-- Stock, Purchases, Meetings, Lessons & Audit Logs
create policy "stock_tenant" on public.stock_items for all to authenticated
  using ((select private.can_access_business(business_id)))
  with check ((select private.can_access_business(business_id)));

create policy "purchases_tenant" on public.purchases for all to authenticated
  using ((select private.can_access_business(business_id)))
  with check ((select private.has_business_role_key(business_id, array['owner', 'manager', 'stock'])));

create policy "meetings_tenant" on public.meetings for all to authenticated
  using ((select private.can_access_business(business_id)))
  with check ((select private.has_business_role_key(business_id, array['owner', 'manager'])));

create policy "lessons_select" on public.lessons for select to authenticated
  using (is_published = true or (select private.is_platform_admin()));
create policy "lessons_manage_admin" on public.lessons for all to authenticated
  using ((select private.is_platform_admin()))
  with check ((select private.is_platform_admin()));

create policy "audit_logs_select" on public.desk_audit_logs for select to authenticated
  using ((select private.has_business_role_key(business_id, array['owner', 'manager'])));
create policy "audit_logs_insert" on public.desk_audit_logs for insert to authenticated
  with check ((select private.can_access_business(business_id)));
