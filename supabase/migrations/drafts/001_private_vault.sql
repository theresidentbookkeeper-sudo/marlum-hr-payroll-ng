-- DRAFT 001: private vault for staff personal data.
-- NOT APPLIED. Review first. Safe to run on its own: it only ADDS a locked schema and does not change the live app.
--
-- Idea: real names, account numbers, BVN, phone and email live only here, encrypted by the server
-- function with a key held in a server secret. The app and the AI agent work with the codes.
-- Nobody using the app's public key can read this schema. Only service_role (server functions) can.

create schema if not exists private;

revoke all on schema private from public, anon, authenticated;
grant usage on schema private to service_role;

create sequence if not exists private.employee_code_seq start 1;
create sequence if not exists private.account_code_seq  start 1;

create table if not exists private.employee_pii (
  employee_id  text primary key,                 -- the app's existing employee id (e.id)
  code         text not null unique,             -- masked code shown in the app, e.g. EMP-0142
  account_code text unique,                      -- masked account code, e.g. ACC-0142
  name_enc     bytea,                            -- ciphertext only; encrypted by the server function
  account_enc  bytea,
  bvn_enc      bytea,
  phone_enc    bytea,
  email_enc    bytea,
  bank_name    text,
  bank_code    text,
  sort_code    text,
  key_version  int         not null default 1,   -- lets the key be rotated later
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  constraint employee_code_format check (code ~ '^EMP-[0-9]{4,}$'),
  constraint account_code_format  check (account_code is null or account_code ~ '^ACC-[0-9]{4,}$')
);

create or replace function private.next_employee_code() returns text
language sql as $$ select 'EMP-' || lpad(nextval('private.employee_code_seq')::text, 4, '0') $$;

create or replace function private.next_account_code() returns text
language sql as $$ select 'ACC-' || lpad(nextval('private.account_code_seq')::text, 4, '0') $$;

-- Row level security on, with NO policies: no one but service_role (which bypasses it) can read or write.
alter table private.employee_pii enable row level security;

revoke all on all tables    in schema private from public, anon, authenticated;
revoke all on all sequences in schema private from public, anon, authenticated;
revoke all on all functions in schema private from public, anon, authenticated;

grant all     on all tables    in schema private to service_role;
grant usage, select on all sequences in schema private to service_role;
grant execute on all functions in schema private to service_role;
