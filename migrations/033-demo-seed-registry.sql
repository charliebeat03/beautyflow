-- 033: registry for explicitly marked demo accounts; deletions are scoped to recorded user IDs.
CREATE TABLE IF NOT EXISTS public.demo_seed_registry (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  run_key TEXT NOT NULL UNIQUE,
  user_ids UUID[] NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.demo_seed_registry ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.demo_seed_registry FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS demo_seed_registry_system ON public.demo_seed_registry;
CREATE POLICY demo_seed_registry_system ON public.demo_seed_registry
 FOR ALL TO beautyflow_runtime USING (private.is_system()) WITH CHECK (private.is_system());
GRANT SELECT,INSERT,UPDATE,DELETE ON public.demo_seed_registry TO beautyflow_runtime;
