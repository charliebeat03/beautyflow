-- 031: allow self-service professional signup and trusted system bootstrap.
DROP POLICY IF EXISTS usuarios_insert ON public.usuarios;
CREATE POLICY usuarios_insert ON public.usuarios FOR INSERT TO beautyflow_runtime
WITH CHECK (
  private.is_system()
  OR (
    id=private.current_user_id()
    AND rol_id IN (
      SELECT r.id FROM public.roles r WHERE r.nombre IN ('CLIENTE','PROFESIONAL')
    )
  )
);
