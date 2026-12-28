-- Add location fields to universities for location-wise browsing and search
ALTER TABLE public.universities
  ADD COLUMN IF NOT EXISTS country TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS state TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS city TEXT NOT NULL DEFAULT '';

CREATE INDEX IF NOT EXISTS idx_universities_location
  ON public.universities(country, state, city);
