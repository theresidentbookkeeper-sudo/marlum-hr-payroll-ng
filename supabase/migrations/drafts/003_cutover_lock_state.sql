-- DRAFT 003: CUT-OVER. DO NOT RUN until ALL of these are true:
--   1. The server functions get-state and save-state are deployed and tested.
--   2. The app has been switched to call them instead of reading marlum_app_state directly.
--   3. The employee PII has been moved into private.employee_pii and removed from the stored state.
--   4. A full backup exists, and you have tried the rollback below on a copy.
--
-- After this, the app's public key can no longer read or write the state table at all.
-- Only the server functions (service_role) can.

revoke select, insert, update, delete on public.marlum_app_state from anon, authenticated;
grant  select, insert, update, delete on public.marlum_app_state to service_role;

-- ROLLBACK (restores the old direct access):
--   grant select, insert, update on public.marlum_app_state to authenticated;
