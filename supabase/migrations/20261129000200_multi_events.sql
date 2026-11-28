-- Migration: Multi-Event Management & Isolated Registrations
-- Creates public.events and links public.registrations to specific events via event_id

CREATE TABLE IF NOT EXISTS public.events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE CHECK (char_length(trim(slug)) > 0),
  title_ar TEXT NOT NULL CHECK (char_length(trim(title_ar)) > 0),
  title_en TEXT NOT NULL CHECK (char_length(trim(title_en)) > 0),
  description_ar TEXT NOT NULL DEFAULT '',
  description_en TEXT NOT NULL DEFAULT '',
  date_ar TEXT NOT NULL DEFAULT '',
  date_en TEXT NOT NULL DEFAULT '',
  time_ar TEXT NOT NULL DEFAULT '',
  time_en TEXT NOT NULL DEFAULT '',
  location_ar TEXT NOT NULL DEFAULT '',
  location_en TEXT NOT NULL DEFAULT '',
  capacity INTEGER NOT NULL DEFAULT 150 CHECK (capacity > 0),
  icon TEXT NOT NULL DEFAULT 'sparkles',
  logo_data_url TEXT,
  is_registration_open BOOLEAN NOT NULL DEFAULT true,
  is_default BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.registrations
  ADD COLUMN IF NOT EXISTS event_id UUID REFERENCES public.events(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_events_slug ON public.events (slug);
CREATE INDEX IF NOT EXISTS idx_registrations_event_id ON public.registrations (event_id);

REVOKE ALL ON TABLE public.events FROM PUBLIC, anon;
GRANT SELECT ON TABLE public.events TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.events TO authenticated;
GRANT ALL PRIVILEGES ON TABLE public.events TO service_role;

ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS events_public_read ON public.events;
CREATE POLICY events_public_read
  ON public.events
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS events_admin_write ON public.events;
CREATE POLICY events_admin_write
  ON public.events
  FOR ALL
  TO authenticated
  USING ((SELECT private.is_active_admin()))
  WITH CHECK ((SELECT private.is_active_admin()));
