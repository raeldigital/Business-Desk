-- ============================================================================
-- THE REFINERY WORK SYSTEM — STARTER ORGANIZATION SEED
-- Run AFTER 0001_refinery_work_system.sql in the Supabase SQL Editor
-- ============================================================================

insert into public.organizations (
  id,
  name,
  slug,
  is_internal,
  industry,
  contact_email,
  contact_phone,
  health_status
)
values (
  '00000000-0000-0000-0000-000000000001',
  'The Refinery',
  'the-refinery',
  true,
  'Organizational Consulting & Transformation',
  'hello@therefinery.co',
  '+234 803 000 1000',
  'healthy'
)
on conflict (slug) do nothing;
