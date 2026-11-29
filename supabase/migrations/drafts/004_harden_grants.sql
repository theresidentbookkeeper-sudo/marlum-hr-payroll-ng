-- DRAFT 004: remove permissions the app does not need (defence in depth).
-- NOT APPLIED. Review first. Test by logging in as each role afterwards.
-- Found on the live database: the 'anon' role (anyone holding the public key, not logged in) has full table
-- grants such as INSERT, UPDATE, DELETE and TRUNCATE on public tables. Row level security currently blocks it,
-- because every policy is "to authenticated", but the grants should not be there.
-- Logged-in users also hold TRUNCATE, REFERENCES and TRIGGER, which they never need.

revoke all on all tables    in schema public from anon;
revoke all on all sequences in schema public from anon;
revoke all on all functions in schema public from anon;

revoke truncate, references, trigger on all tables in schema public from authenticated;

-- Stop future tables from being created with the same open grants.
alter default privileges in schema public revoke all on tables    from anon;
alter default privileges in schema public revoke all on sequences from anon;
alter default privileges in schema public revoke all on functions from anon;

-- ROLLBACK (restores the old grants):
--   grant select, insert, update, delete on all tables in schema public to anon;
--   grant truncate, references, trigger on all tables in schema public to authenticated;
