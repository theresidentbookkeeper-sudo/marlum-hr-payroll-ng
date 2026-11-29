-- DRAFT 002: append-only security audit log.
-- NOT APPLIED. Review first.
-- Checked against the live database on 29 Nov 2026:
--   * public.audit_log ALREADY EXISTS (different columns, 0 rows, unused by the app). This script therefore
--     creates a NEW table, public.security_audit_log, and leaves the existing one untouched.
--   * public.has_role(text) and public.has_any_role(text[]) ALREADY EXIST (security definer), so they are reused.
--   * Role codes in the live roles table: super_admin, hr, accountant, md_approver, financial_controller, employee.

create table if not exists public.security_audit_log (
  id         bigint generated always as identity primary key,
  at         timestamptz not null default now(),
  actor      uuid,
  actor_role text,
  action     text not null,                 -- e.g. reveal_name, reveal_account, payment_file, state_save
  target     text,                          -- employee code or run id; never a real name or account number
  detail     jsonb not null default '{}'::jsonb
);

alter table public.security_audit_log enable row level security;

revoke all on public.security_audit_log from public, anon, authenticated;
grant select on public.security_audit_log to authenticated;      -- narrowed by the policy below
grant select, insert on public.security_audit_log to service_role;

create policy security_audit_read_super_admin on public.security_audit_log
  for select to authenticated using ((select public.has_role('super_admin')));

create or replace function private.audit_block_change() returns trigger
language plpgsql as $$ begin raise exception 'security_audit_log is append-only'; end $$;

create trigger audit_no_update_delete before update or delete on public.security_audit_log
  for each row execute function private.audit_block_change();
create trigger audit_no_truncate before truncate on public.security_audit_log
  for each statement execute function private.audit_block_change();
