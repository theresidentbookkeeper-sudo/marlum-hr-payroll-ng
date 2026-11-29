-- DRAFT 002: append-only audit log and role helpers.
-- NOT APPLIED. Review first.
-- ASSUMPTION TO VERIFY against the live schema: public.roles(id, code) and public.user_roles(user_id, role_id),
-- as the app reads them with  from('user_roles').select('roles(code,name)').  Run export_schema.sql and compare.

create or replace function public.current_role_codes() returns text[]
language sql stable security definer set search_path = public as $$
  select coalesce(array_agg(r.code), '{}'::text[])
  from public.user_roles ur
  join public.roles r on r.id = ur.role_id
  where ur.user_id = auth.uid()
$$;

create or replace function public.is_super_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select 'super_admin' = any (public.current_role_codes())
$$;

revoke all on function public.current_role_codes() from public;
revoke all on function public.is_super_admin()     from public;
grant execute on function public.current_role_codes() to authenticated, service_role;
grant execute on function public.is_super_admin()     to authenticated, service_role;

create table if not exists public.audit_log (
  id         bigint generated always as identity primary key,
  at         timestamptz not null default now(),
  actor      uuid,
  actor_role text,
  action     text not null,                 -- e.g. reveal_name, reveal_account, payment_file, state_save
  target     text,                          -- employee code or run id; never a real name or account number
  detail     jsonb not null default '{}'::jsonb
);

alter table public.audit_log enable row level security;

revoke all on public.audit_log from public, anon, authenticated;
grant select on public.audit_log to authenticated;     -- narrowed by the policy below
grant select, insert on public.audit_log to service_role;

create policy audit_read_super_admin on public.audit_log
  for select to authenticated using (public.is_super_admin());

create or replace function private.audit_block_change() returns trigger
language plpgsql as $$ begin raise exception 'audit_log is append-only'; end $$;

create trigger audit_no_update_delete before update or delete on public.audit_log
  for each row execute function private.audit_block_change();
create trigger audit_no_truncate before truncate on public.audit_log
  for each statement execute function private.audit_block_change();
