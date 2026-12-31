-- 028: allow an owner to reject only their own pending payment as part of cancellation.
-- Approval, amount changes and other payment mutations remain admin/system-only.
CREATE POLICY pagos_owner_cancel_pending
ON public.pagos
FOR UPDATE TO beautyflow_runtime
USING (
  usuario_id=private.current_user_id()
  AND estado='PENDIENTE'
  AND EXISTS (
    SELECT 1 FROM public.suscripciones s
    WHERE s.id=pagos.suscripcion_id AND s.usuario_id=private.current_user_id()
  )
)
WITH CHECK (
  usuario_id=private.current_user_id()
  AND estado='RECHAZADO'
  AND EXISTS (
    SELECT 1 FROM public.suscripciones s
    WHERE s.id=pagos.suscripcion_id AND s.usuario_id=private.current_user_id()
  )
);
