-- Remove the unused duplicate bucket created during the storage implementation spike.
-- Never remove it if any object has already been uploaded.
DELETE FROM storage.buckets b
WHERE b.id='beautyflow-public-media'
  AND NOT EXISTS (SELECT 1 FROM storage.objects o WHERE o.bucket_id=b.id);
