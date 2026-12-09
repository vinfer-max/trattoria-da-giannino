-- Read-only regression checks; each rule fails with division by zero if broken.
SELECT 1 / ((NOT EXISTS (
  SELECT 1 FROM pg_trigger WHERE tgname = 'on_auth_user_created_first_admin'
) AND to_regprocedure('public.handle_first_admin()') IS NULL)::integer)
AS no_automatic_administrator;

SELECT 1 / ((NOT has_function_privilege('anon', 'public.has_role(uuid,public.app_role)', 'EXECUTE'))::integer)
AS anonymous_cannot_check_roles;

WITH administrator AS MATERIALIZED (
  SELECT user_id FROM public.user_roles WHERE role = 'admin' LIMIT 1
), request_identity AS MATERIALIZED (
  SELECT set_config('request.jwt.claim.sub', user_id::text, true), user_id FROM administrator
)
SELECT 1 / (public.has_role(user_id, 'admin')::integer) AS administrator_keeps_own_access
FROM request_identity;

WITH different_identity AS MATERIALIZED (
  SELECT set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000000', true)
), administrator AS MATERIALIZED (
  SELECT user_id FROM public.user_roles WHERE role = 'admin' LIMIT 1
)
SELECT 1 / ((NOT public.has_role(user_id, 'admin'))::integer) AS other_users_cannot_check_admin
FROM different_identity CROSS JOIN administrator;