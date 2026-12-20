BEGIN;

ALTER TABLE public.projects
  ADD COLUMN IF NOT EXISTS building_model jsonb;

NOTIFY pgrst, 'reload schema';

COMMIT;
