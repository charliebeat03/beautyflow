-- BeautyFlow 024: durable public media bucket for profile and portfolio images.
-- Files are uploaded only by the authenticated Express server using its server-side secret key.
-- The bucket is public for read-only image delivery, matching the existing public /uploads behaviour.
INSERT INTO storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
VALUES (
 'beautyflow-public-media',
 'beautyflow-public-media',
 true,
 3145728,
 ARRAY['image/jpeg','image/png','image/webp']::text[]
)
ON CONFLICT (id) DO UPDATE SET
 name=EXCLUDED.name,
 public=true,
 file_size_limit=EXCLUDED.file_size_limit,
 allowed_mime_types=EXCLUDED.allowed_mime_types;
