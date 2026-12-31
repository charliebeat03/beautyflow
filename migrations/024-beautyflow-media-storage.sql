-- BeautyFlow 024: public-read media bucket; writes remain server-proxied by a private Edge Function.
-- The storage schema is supplied by Supabase. Vanilla PostgreSQL CI skips this provider-specific step.
DO $migration$
BEGIN
  IF to_regclass('storage.buckets') IS NOT NULL THEN
    EXECUTE $sql$
      INSERT INTO storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
      VALUES ('beautyflow-media','beautyflow-media',true,3145728,ARRAY['image/jpeg','image/png','image/webp'])
      ON CONFLICT (id) DO UPDATE SET
        public=true,
        file_size_limit=EXCLUDED.file_size_limit,
        allowed_mime_types=EXCLUDED.allowed_mime_types
    $sql$;
  ELSE
    RAISE NOTICE 'Supabase Storage schema is unavailable; skipping provider-specific bucket provisioning.';
  END IF;
END
$migration$;
