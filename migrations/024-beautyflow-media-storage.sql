-- BeautyFlow 024: public-read media bucket; writes remain server-proxied by a private Edge Function.
-- Supabase provisions storage.buckets. Plain PostgreSQL CI does not, so skip only the
-- provider-owned bucket statement there while still validating the rest of the migration chain.
DO $$
BEGIN
  IF to_regclass('storage.buckets') IS NOT NULL THEN
    EXECUTE $bucket$
      INSERT INTO storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
      VALUES ('beautyflow-media','beautyflow-media',true,3145728,ARRAY['image/jpeg','image/png','image/webp'])
      ON CONFLICT (id) DO UPDATE SET
        public=true,
        file_size_limit=EXCLUDED.file_size_limit,
        allowed_mime_types=EXCLUDED.allowed_mime_types
    $bucket$;
  ELSE
    RAISE NOTICE 'Supabase Storage schema is not present; bucket provisioning is deferred to Supabase.';
  END IF;
END
$$;
