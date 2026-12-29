-- ============================================================================
-- BUSINESS DESK (by The Refinery) — OPTIONAL STARTER LEARNING LESSONS SEED
-- Run AFTER 0002_business_desk_v1.sql in the Supabase SQL Editor
-- ============================================================================

insert into public.lessons (industry, category, title, summary, format, duration_minutes, is_published)
values
  (
    'all',
    'sales',
    'How to Keep Cash Collected Above 90% Every Month',
    'Simple 60% deposit policy, polite 48-hour balance follow-up scripts, and avoiding silent credit traps.',
    'video',
    12,
    true
  ),
  (
    'all',
    'leadership',
    'Running a 5-Minute Daily Closing Check-In That Builds Ownership',
    'How managers coach blockers without micromanaging — and why every reschedule needs a logged reason.',
    'reading',
    7,
    true
  ),
  (
    'fashion',
    'industry_skill',
    'Zero Late Fittings: Workshop Queue & Fabric Reorder Buffers',
    'Preventing last-minute fabric shortages and sequencing cutting, sewing, and QC proof.',
    'video',
    15,
    true
  ),
  (
    'restaurant',
    'industry_skill',
    'Daily Cold-Room Counts & Closing POS Reconciliation',
    'Preventing ingredient stockouts during rush hours and catching cash leaks same day.',
    'reading',
    8,
    true
  ),
  (
    'salon',
    'industry_skill',
    'Turning First-Time Bookings Into Monthly Repeat Clients',
    'Simple checkout rebooking scripts and deposit rules that cut no-shows.',
    'video',
    10,
    true
  );
