CREATE TABLE public.voice_studio_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  word text NOT NULL,
  storage_path text,
  status text NOT NULL DEFAULT 'recorded',
  corrected_spelling text,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.voice_studio_items TO authenticated;
GRANT ALL ON public.voice_studio_items TO service_role;
ALTER TABLE public.voice_studio_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage studio items" ON public.voice_studio_items FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role)) WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins read raw voice" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'voice-raw-recordings' AND public.has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins insert raw voice" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'voice-raw-recordings' AND public.has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins delete raw voice" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'voice-raw-recordings' AND public.has_role(auth.uid(), 'admin'::app_role));