-- ============================================================================
-- THE REFINERY WORK SYSTEM — INITIAL SCHEMA, TRIGGERS & STRICT RLS
-- Prepared for: The Refinery (Abiola Samuel Omolayo, Founder & CEO)
-- ============================================================================

create extension if not exists pgcrypto;

-- Private schema for RLS security-definer helpers (never exposed via PostgREST)
create schema if not exists private;

-- ============================================================================
-- 1. CORE TABLES
-- ============================================================================

create table public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  is_internal boolean not null default false,
  industry text,
  logo_url text,
  contact_email text,
  contact_phone text,
  health_status text not null default 'healthy'
    check (health_status in ('healthy', 'attention', 'at_risk')),
  -- Configurable toggles covering PDF Section 16 "Open Decisions"
  settings jsonb not null default '{
    "red_flag_grace_hours": 0,
    "amber_warning_hours": 24,
    "require_ceo_approval": false,
    "coach_sees_client_sales": true,
    "multi_role_default_view": "combined"
  }'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null,
  phone text,
  avatar_url text,
  primary_organization_id uuid references public.organizations(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index profiles_primary_org_idx on public.profiles (primary_organization_id);

-- Multi-role support: one person can hold CEO + Sales Lead + CKO simultaneously
create table public.user_role_assignments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  organization_id uuid not null references public.organizations(id) on delete cascade,
  role text not null check (
    role in (
      'ceo',
      'execution_coach',
      'execution_team',
      'sales_lead',
      'sales_member',
      'cko',
      'business_owner'
    )
  ),
  specialty text, -- e.g. 'Brand Designer', 'Videographer', 'Video Editor', 'Social Media Manager'
  responsibilities text,
  created_at timestamptz not null default now(),
  unique (user_id, organization_id, role)
);

create index user_roles_user_id_idx on public.user_role_assignments (user_id);
create index user_roles_org_id_idx on public.user_role_assignments (organization_id);
create index user_roles_role_idx on public.user_role_assignments (role);

-- Consultations (Date, Time, Venue + Overview + Execution Plan Summary)
create table public.consultations (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  senior_coach_id uuid references public.profiles(id) on delete set null,
  execution_coach_id uuid references public.profiles(id) on delete set null,
  title text not null,
  scheduled_at timestamptz not null,
  venue text not null,
  overview_summary text,
  execution_plan_summary text,
  internal_coach_notes text,
  status text not null default 'scheduled'
    check (status in ('scheduled', 'completed', 'handed_off', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index consultations_org_id_idx on public.consultations (organization_id);
create index consultations_senior_coach_idx on public.consultations (senior_coach_id);
create index consultations_exec_coach_idx on public.consultations (execution_coach_id);
create index consultations_scheduled_at_idx on public.consultations (scheduled_at);

-- Periodic Goals (e.g., "Help the business 5x its revenue in 90 days")
create table public.goals (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  consultation_id uuid references public.consultations(id) on delete set null,
  title text not null,
  description text,
  period_days integer not null default 90,
  start_date date not null default current_date,
  target_date date not null,
  target_metric_label text,
  currency_or_unit text default 'NGN',
  baseline_value numeric(14,2),
  target_value numeric(14,2),
  current_value numeric(14,2) default 0,
  risk_status text not null default 'on_track'
    check (risk_status in ('on_track', 'due_soon', 'at_risk', 'completed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index goals_org_id_idx on public.goals (organization_id);
create index goals_consultation_id_idx on public.goals (consultation_id);

-- Projects (Target e.g. '23 of 50', Action e.g. 'Complete Rebrand', or Hybrid)
create table public.projects (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  goal_id uuid not null references public.goals(id) on delete cascade,
  execution_coach_id uuid references public.profiles(id) on delete set null,
  title text not null,
  description text,
  project_type text not null default 'action'
    check (project_type in ('target', 'action', 'hybrid')),
  target_number numeric(14,2),
  current_number numeric(14,2) not null default 0,
  unit_label text,
  due_date date not null,
  approval_status text not null default 'approved'
    check (approval_status in ('draft', 'pending_ceo_approval', 'approved')),
  risk_status text not null default 'on_track'
    check (risk_status in ('on_track', 'due_soon', 'at_risk', 'completed')),
  overdue_tasks_count integer not null default 0,
  reminder_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index projects_org_id_idx on public.projects (organization_id);
create index projects_goal_id_idx on public.projects (goal_id);
create index projects_exec_coach_idx on public.projects (execution_coach_id);

-- Tasks: Strictly ONE owner, ONE deadline
create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  goal_id uuid references public.goals(id) on delete cascade,
  project_id uuid references public.projects(id) on delete cascade,
  title text not null,
  description text,
  owner_id uuid not null references public.profiles(id) on delete restrict,
  assigned_by uuid references public.profiles(id) on delete set null,
  assignee_group text not null default 'refinery_team'
    check (assignee_group in ('refinery_team', 'business_owner', 'sales_team', 'coach')),
  specialty_tag text,
  role_context text,
  due_at timestamptz not null,
  status text not null default 'not_started'
    check (status in ('not_started', 'in_progress', 'delivered', 'overdue')),
  is_personal_schedule boolean not null default false,
  is_private_to_owner boolean not null default false,
  delivered_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint tasks_project_required_unless_personal
    check (is_personal_schedule = true or project_id is not null)
);

create index tasks_org_id_idx on public.tasks (organization_id);
create index tasks_project_id_idx on public.tasks (project_id);
create index tasks_goal_id_idx on public.tasks (goal_id);
create index tasks_owner_id_idx on public.tasks (owner_id);
create index tasks_assigned_by_idx on public.tasks (assigned_by);
create index tasks_due_status_idx on public.tasks (status, due_at);

-- Traceable Task Activity History
create table public.task_activity_logs (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.tasks(id) on delete cascade,
  organization_id uuid not null references public.organizations(id) on delete cascade,
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index task_logs_task_id_idx on public.task_activity_logs (task_id);
create index task_logs_org_id_idx on public.task_activity_logs (organization_id);
create index task_logs_actor_id_idx on public.task_activity_logs (actor_id);

-- Leads & Closing Pipeline (Sales Team + Business Owner)
create table public.leads (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  owner_id uuid references public.profiles(id) on delete set null,
  contact_name text not null,
  company_name text,
  contact_info text,
  source text not null default 'referral'
    check (source in ('referral', 'inbound', 'outbound', 'ads', 'social', 'other')),
  stage text not null default 'new'
    check (stage in ('new', 'contacted', 'proposal', 'closed_won', 'closed_lost')),
  expected_value numeric(14,2) not null default 0,
  currency text not null default 'NGN',
  notes text,
  last_activity_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index leads_org_id_idx on public.leads (organization_id);
create index leads_owner_id_idx on public.leads (owner_id);
create index leads_stage_idx on public.leads (organization_id, stage);

-- Sales & Payments: Tracks 'Sale Made' separately from 'Payment Received'
create table public.sales_records (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  lead_id uuid references public.leads(id) on delete set null,
  recorded_by uuid references public.profiles(id) on delete set null,
  customer_name text not null,
  description text not null,
  currency text not null default 'NGN',
  sale_amount numeric(14,2) not null check (sale_amount >= 0),
  amount_paid numeric(14,2) not null default 0 check (amount_paid >= 0),
  balance_due numeric(14,2) generated always as (greatest(sale_amount - amount_paid, 0)) stored,
  payment_status text generated always as (
    case
      when amount_paid >= sale_amount then 'paid_in_full'
      when amount_paid > 0 then 'part_paid'
      else 'unpaid'
    end
  ) stored,
  sold_at timestamptz not null default now(),
  notes text,
  created_at timestamptz not null default now()
);

create index sales_org_id_idx on public.sales_records (organization_id);
create index sales_lead_id_idx on public.sales_records (lead_id);
create index sales_recorded_by_idx on public.sales_records (recorded_by);
create index sales_sold_at_idx on public.sales_records (organization_id, sold_at desc);

-- Notifications & Escalation Alerts
create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  organization_id uuid references public.organizations(id) on delete cascade,
  project_id uuid references public.projects(id) on delete cascade,
  task_id uuid references public.tasks(id) on delete cascade,
  kind text not null
    check (kind in ('red_flag', 'due_soon', 'handoff', 'consultation_prep', 'delivery_update')),
  title text not null,
  body text,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index notifications_recipient_idx on public.notifications (recipient_id, is_read, created_at desc);
create index notifications_org_id_idx on public.notifications (organization_id);
create index notifications_project_id_idx on public.notifications (project_id);
create index notifications_task_id_idx on public.notifications (task_id);

-- ============================================================================
-- 2. RED-FLAG ESCALATION & AUDIT TRIGGERS
-- ============================================================================

create or replace function public.sync_red_flag_escalation()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_project_id uuid := coalesce(new.project_id, old.project_id);
  v_goal_id uuid := coalesce(new.goal_id, old.goal_id);
  v_org_id uuid := coalesce(new.organization_id, old.organization_id);
  v_overdue_count integer;
  v_risky_projects integer;
begin
  if v_project_id is not null then
    select count(*)
      into v_overdue_count
      from public.tasks t
     where t.project_id = v_project_id
       and t.status <> 'delivered'
       and (t.status = 'overdue' or t.due_at < now());

    update public.projects
       set overdue_tasks_count = v_overdue_count,
           risk_status = case
             when v_overdue_count > 0 then 'at_risk'
             else 'on_track'
           end,
           updated_at = now()
     where id = v_project_id
     returning goal_id into v_goal_id;
  end if;

  if v_goal_id is not null then
    select count(*)
      into v_risky_projects
      from public.projects p
     where p.goal_id = v_goal_id
       and p.risk_status = 'at_risk';

    update public.goals
       set risk_status = case
             when v_risky_projects > 0 then 'at_risk'
             else 'on_track'
           end,
           updated_at = now()
     where id = v_goal_id;
  end if;

  if v_org_id is not null then
    update public.organizations o
       set health_status = case
             when exists (
               select 1 from public.goals g
                where g.organization_id = v_org_id and g.risk_status = 'at_risk'
             ) then 'at_risk'
             else 'healthy'
           end,
           updated_at = now()
     where o.id = v_org_id;
  end if;

  return coalesce(new, old);
end;
$$;

create trigger trg_tasks_red_flag_escalation
after insert or update or delete on public.tasks
for each row execute function public.sync_red_flag_escalation();

create or replace function public.log_task_activity()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    insert into public.task_activity_logs (task_id, organization_id, actor_id, action, details)
    values (
      new.id,
      new.organization_id,
      coalesce((select auth.uid()), new.assigned_by, new.owner_id),
      'created',
      jsonb_build_object('status', new.status, 'due_at', new.due_at, 'owner_id', new.owner_id)
    );
  elsif tg_op = 'UPDATE' then
    if old.status is distinct from new.status then
      insert into public.task_activity_logs (task_id, organization_id, actor_id, action, details)
      values (
        new.id,
        new.organization_id,
        (select auth.uid()),
        'status_changed',
        jsonb_build_object('from', old.status, 'to', new.status)
      );
    end if;
    if old.due_at is distinct from new.due_at then
      insert into public.task_activity_logs (task_id, organization_id, actor_id, action, details)
      values (
        new.id,
        new.organization_id,
        (select auth.uid()),
        'deadline_changed',
        jsonb_build_object('from', old.due_at, 'to', new.due_at)
      );
    end if;
    if old.owner_id is distinct from new.owner_id then
      insert into public.task_activity_logs (task_id, organization_id, actor_id, action, details)
      values (
        new.id,
        new.organization_id,
        (select auth.uid()),
        'reassigned',
        jsonb_build_object('from', old.owner_id, 'to', new.owner_id)
      );
    end if;
  end if;
  return new;
end;
$$;

create trigger trg_tasks_audit_log
after insert or update on public.tasks
for each row execute function public.log_task_activity();

-- ============================================================================
-- 3. PRIVATE RLS HELPER FUNCTIONS
-- ============================================================================

create or replace function private.is_ceo()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
      from public.user_role_assignments ura
      join public.organizations o on o.id = ura.organization_id
     where ura.user_id = (select auth.uid())
       and ura.role = 'ceo'
       and o.is_internal = true
  );
$$;

create or replace function private.is_coach_for_org(target_org_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
      from public.user_role_assignments ura
     where ura.user_id = (select auth.uid())
       and ura.role in ('ceo', 'execution_coach')
       and (
         ura.organization_id = target_org_id
         or exists (
           select 1 from public.organizations o
            where o.id = ura.organization_id and o.is_internal = true
         )
       )
  );
$$;

create or replace function private.has_org_role(target_org_id uuid, allowed_roles text[])
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
      from public.user_role_assignments ura
     where ura.user_id = (select auth.uid())
       and ura.organization_id = target_org_id
       and ura.role = any(allowed_roles)
  );
$$;

revoke all on schema private from public, anon;
grant usage on schema private to authenticated;
revoke all on all functions in schema private from public, anon;
grant execute on all functions in schema private to authenticated;

-- ============================================================================
-- 4. ROW-LEVEL SECURITY POLICIES (STRICT CLIENT DATA SEPARATION)
-- ============================================================================

alter table public.organizations enable row level security;
alter table public.profiles enable row level security;
alter table public.user_role_assignments enable row level security;
alter table public.consultations enable row level security;
alter table public.goals enable row level security;
alter table public.projects enable row level security;
alter table public.tasks enable row level security;
alter table public.task_activity_logs enable row level security;
alter table public.leads enable row level security;
alter table public.sales_records enable row level security;
alter table public.notifications enable row level security;

create policy "orgs_select" on public.organizations
  for select to authenticated
  using (
    (select private.is_ceo())
    or (select private.is_coach_for_org(id))
    or (select private.has_org_role(id, array['business_owner', 'sales_lead', 'sales_member', 'execution_team', 'cko']))
    or exists (
      select 1 from public.tasks t
       where t.organization_id = organizations.id
         and t.owner_id = (select auth.uid())
    )
  );

create policy "orgs_write_ceo_coach" on public.organizations
  for all to authenticated
  using ((select private.is_ceo()) or (select private.is_coach_for_org(id)))
  with check ((select private.is_ceo()) or (select private.is_coach_for_org(id)));

create policy "profiles_select" on public.profiles
  for select to authenticated
  using (
    id = (select auth.uid())
    or (select private.is_ceo())
    or primary_organization_id in (
      select ura.organization_id from public.user_role_assignments ura
       where ura.user_id = (select auth.uid())
    )
  );

create policy "profiles_update_self_or_ceo" on public.profiles
  for update to authenticated
  using (id = (select auth.uid()) or (select private.is_ceo()))
  with check (id = (select auth.uid()) or (select private.is_ceo()));

create policy "profiles_insert_self_or_ceo" on public.profiles
  for insert to authenticated
  with check (id = (select auth.uid()) or (select private.is_ceo()));

create policy "roles_select" on public.user_role_assignments
  for select to authenticated
  using (
    user_id = (select auth.uid())
    or (select private.is_ceo())
    or (select private.is_coach_for_org(organization_id))
  );

create policy "roles_manage_ceo" on public.user_role_assignments
  for all to authenticated
  using ((select private.is_ceo()))
  with check ((select private.is_ceo()));

create policy "consultations_select" on public.consultations
  for select to authenticated
  using (
    (select private.is_ceo())
    or (select private.is_coach_for_org(organization_id))
    or (select private.has_org_role(organization_id, array['business_owner']))
  );

create policy "consultations_write" on public.consultations
  for all to authenticated
  using ((select private.is_ceo()) or (select private.is_coach_for_org(organization_id)))
  with check ((select private.is_ceo()) or (select private.is_coach_for_org(organization_id)));

create policy "goals_select" on public.goals
  for select to authenticated
  using (
    (select private.is_ceo())
    or (select private.is_coach_for_org(organization_id))
    or (select private.has_org_role(organization_id, array['business_owner']))
  );

create policy "goals_write" on public.goals
  for all to authenticated
  using ((select private.is_ceo()) or (select private.is_coach_for_org(organization_id)))
  with check ((select private.is_ceo()) or (select private.is_coach_for_org(organization_id)));

create policy "projects_select" on public.projects
  for select to authenticated
  using (
    (select private.is_ceo())
    or (select private.is_coach_for_org(organization_id))
    or (select private.has_org_role(organization_id, array['business_owner']))
    or exists (
      select 1 from public.tasks t
       where t.project_id = projects.id
         and t.owner_id = (select auth.uid())
    )
  );

create policy "projects_write" on public.projects
  for all to authenticated
  using ((select private.is_ceo()) or (select private.is_coach_for_org(organization_id)))
  with check ((select private.is_ceo()) or (select private.is_coach_for_org(organization_id)));

create policy "tasks_select" on public.tasks
  for select to authenticated
  using (
    owner_id = (select auth.uid())
    or (
      is_private_to_owner = false
      and (
        (select private.is_ceo())
        or (select private.is_coach_for_org(organization_id))
        or (
          is_personal_schedule = false
          and (select private.has_org_role(organization_id, array['business_owner']))
        )
      )
    )
  );

create policy "tasks_insert" on public.tasks
  for insert to authenticated
  with check (
    (select private.is_ceo())
    or (select private.is_coach_for_org(organization_id))
    or (
      owner_id = (select auth.uid())
      and (select private.has_org_role(organization_id, array['business_owner', 'sales_lead', 'sales_member']))
    )
  );

create policy "tasks_update" on public.tasks
  for update to authenticated
  using (
    owner_id = (select auth.uid())
    or (select private.is_ceo())
    or (select private.is_coach_for_org(organization_id))
  )
  with check (
    owner_id = (select auth.uid())
    or (select private.is_ceo())
    or (select private.is_coach_for_org(organization_id))
  );

create policy "tasks_delete" on public.tasks
  for delete to authenticated
  using (
    (is_personal_schedule = true and owner_id = (select auth.uid()))
    or (select private.is_ceo())
    or (select private.is_coach_for_org(organization_id))
  );

create policy "task_logs_select" on public.task_activity_logs
  for select to authenticated
  using (
    exists (
      select 1 from public.tasks t
       where t.id = task_activity_logs.task_id
    )
  );

create policy "task_logs_insert" on public.task_activity_logs
  for insert to authenticated
  with check ((select auth.uid()) is not null);

create policy "leads_select" on public.leads
  for select to authenticated
  using (
    owner_id = (select auth.uid())
    or (select private.is_ceo())
    or (select private.is_coach_for_org(organization_id))
    or (select private.has_org_role(organization_id, array['business_owner', 'sales_lead']))
  );

create policy "leads_write" on public.leads
  for all to authenticated
  using (
    owner_id = (select auth.uid())
    or (select private.is_ceo())
    or (select private.is_coach_for_org(organization_id))
    or (select private.has_org_role(organization_id, array['business_owner', 'sales_lead', 'sales_member']))
  )
  with check (
    (select private.is_ceo())
    or (select private.is_coach_for_org(organization_id))
    or (select private.has_org_role(organization_id, array['business_owner', 'sales_lead', 'sales_member']))
  );

create policy "sales_select" on public.sales_records
  for select to authenticated
  using (
    recorded_by = (select auth.uid())
    or (select private.is_ceo())
    or (select private.is_coach_for_org(organization_id))
    or (select private.has_org_role(organization_id, array['business_owner', 'sales_lead']))
  );

create policy "sales_write" on public.sales_records
  for all to authenticated
  using (
    recorded_by = (select auth.uid())
    or (select private.is_ceo())
    or (select private.is_coach_for_org(organization_id))
    or (select private.has_org_role(organization_id, array['business_owner', 'sales_lead', 'sales_member']))
  )
  with check (
    (select private.is_ceo())
    or (select private.is_coach_for_org(organization_id))
    or (select private.has_org_role(organization_id, array['business_owner', 'sales_lead', 'sales_member']))
  );

create policy "notifications_own" on public.notifications
  for all to authenticated
  using (recipient_id = (select auth.uid()) or (select private.is_ceo()))
  with check (recipient_id = (select auth.uid()) or (select private.is_ceo()));
