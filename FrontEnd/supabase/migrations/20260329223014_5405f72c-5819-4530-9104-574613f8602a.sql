
-- Supply items (configurable by the supplies user)
CREATE TABLE public.supply_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.supply_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "supply_items_all" ON public.supply_items FOR ALL TO public USING (true) WITH CHECK (true);

-- Supply distributions (tracks which soldier received which item)
CREATE TABLE public.supply_distributions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  soldier_id uuid NOT NULL REFERENCES public.soldiers(id) ON DELETE CASCADE,
  supply_item_id uuid NOT NULL REFERENCES public.supply_items(id) ON DELETE CASCADE,
  distributed boolean NOT NULL DEFAULT false,
  distributed_at timestamptz,
  notes text DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(soldier_id, supply_item_id)
);
ALTER TABLE public.supply_distributions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "supply_distributions_all" ON public.supply_distributions FOR ALL TO public USING (true) WITH CHECK (true);

-- Add default supply items
INSERT INTO public.supply_items (name, sort_order) VALUES
  ('أفارول', 1),
  ('قايش', 2),
  ('بيادة', 3),
  ('بيريه', 4),
  ('طقم شتوي', 5),
  ('طقم صيفي', 6);
