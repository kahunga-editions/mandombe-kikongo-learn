DROP POLICY IF EXISTS "Public read public-assets" ON storage.objects;

CREATE POLICY "Admins can list public-assets"
ON storage.objects
FOR SELECT
TO authenticated
USING (bucket_id = 'public-assets' AND public.has_role(auth.uid(), 'admin'::public.app_role));