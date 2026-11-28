-- Migration: Digital Sales & Profit Tracking
-- Creates public.digital_sales for admin-only tracking of digital subscriptions and custom products

CREATE TABLE IF NOT EXISTS public.digital_sales (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_key TEXT NOT NULL CHECK (char_length(trim(product_key)) > 0),
  product_name TEXT NOT NULL CHECK (char_length(trim(product_name)) > 0),
  duration_label TEXT,
  customer_name TEXT,
  notes TEXT,
  cost_price NUMERIC(12, 2) NOT NULL CHECK (cost_price >= 0),
  sell_price NUMERIC(12, 2) NOT NULL CHECK (sell_price >= 0),
  profit NUMERIC(12, 2) GENERATED ALWAYS AS (sell_price - cost_price) STORED,
  sold_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_digital_sales_sold_at ON public.digital_sales (sold_at DESC);
CREATE INDEX IF NOT EXISTS idx_digital_sales_product_key ON public.digital_sales (product_key);

-- Grants & strict admin-only RLS
REVOKE ALL ON TABLE public.digital_sales FROM PUBLIC, anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.digital_sales TO authenticated;
GRANT ALL PRIVILEGES ON TABLE public.digital_sales TO service_role;

ALTER TABLE public.digital_sales ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.digital_sales FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS digital_sales_admin_all ON public.digital_sales;
CREATE POLICY digital_sales_admin_all
  ON public.digital_sales
  FOR ALL
  TO authenticated
  USING ((SELECT private.is_active_admin()))
  WITH CHECK ((SELECT private.is_active_admin()));
