DROP TRIGGER IF EXISTS on_auth_user_created_first_admin ON auth.users;
DROP FUNCTION IF EXISTS public.handle_first_admin();
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
 SELECT (_user_id = auth.uid()) AND EXISTS (
   SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role
 )
$$;
DO $$
BEGIN
 IF EXISTS (SELECT 1 FROM pg_policies WHERE roles && ARRAY['public','anon']::name[] AND concat(qual,' ',with_check) ~ '(^|[^A-Za-z0-9_.]|public\.)has_role\(') THEN
   RAISE EXCEPTION 'Role policies must apply only to authenticated callers';
 END IF;
END $$;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;