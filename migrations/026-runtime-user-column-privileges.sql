-- 026: restrict direct runtime reads of password hashes.
-- Authentication obtains the password hash only through the narrowly scoped,
-- fixed-search-path private.auth_lookup_user_by_email(text) function.
REVOKE SELECT ON public.usuarios FROM beautyflow_runtime;
GRANT SELECT (
  id,rol_id,nombre,apellido,email,telefono,foto_perfil,activo,
  email_verificado,ultimo_acceso,created_at,updated_at,deleted_at
) ON public.usuarios TO beautyflow_runtime;
