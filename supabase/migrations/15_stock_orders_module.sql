-- Stock & Orders Module Migration
-- Execute this in the Supabase Dashboard SQL Editor

-- 1. Create table
CREATE TABLE IF NOT EXISTS public.stock_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  branch text NOT NULL,
  supplier text NOT NULL,
  items text NOT NULL,
  frequency text NOT NULL CHECK (frequency IN ('Weekly', 'Fortnightly', 'Quarterly', 'Annual')),
  send_via text NOT NULL CHECK (send_via IN ('email', 'whatsapp')),
  contact text NOT NULL,
  last_ordered date,
  next_due date,
  status text NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Sent', 'Completed', 'Cancelled')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 2. Enable RLS
ALTER TABLE public.stock_orders ENABLE ROW LEVEL SECURITY;

-- 3. RLS Policies
DROP POLICY IF EXISTS "Admins can do everything on stock_orders" ON public.stock_orders;
CREATE POLICY "Admins can do everything on stock_orders" 
  ON public.stock_orders FOR ALL USING (
    exists (select 1 from public.profiles where profiles.user_id = auth.uid() and profiles.role = 'admin')
  );

DROP POLICY IF EXISTS "Managers can view own branch stock_orders" ON public.stock_orders;
CREATE POLICY "Managers can view own branch stock_orders" 
  ON public.stock_orders FOR SELECT USING (
    exists (
      select 1 from public.profiles ur 
      where ur.user_id = auth.uid() 
      and (ur.branch = stock_orders.branch or stock_orders.branch = 'All Branches')
    )
  );

DROP POLICY IF EXISTS "Managers can manage own branch stock_orders" ON public.stock_orders;
CREATE POLICY "Managers can manage own branch stock_orders" 
  ON public.stock_orders FOR ALL USING (
    exists (
      select 1 from public.profiles ur 
      where ur.user_id = auth.uid() 
      and ur.role = 'manager' 
      and (ur.branch = stock_orders.branch or stock_orders.branch = 'All Branches')
    )
  );

DROP POLICY IF EXISTS "Staff can view own branch stock_orders" ON public.stock_orders;
CREATE POLICY "Staff can view own branch stock_orders" 
  ON public.stock_orders FOR SELECT USING (
    exists (
      select 1 from public.profiles ur 
      where ur.user_id = auth.uid() 
      and (ur.branch = stock_orders.branch or stock_orders.branch = 'All Branches')
    )
  );

-- 4. Seed initial mock data safely (only if empty)
INSERT INTO public.stock_orders (branch, supplier, items, frequency, send_via, contact, last_ordered, next_due, status)
SELECT * FROM (VALUES
  ('Ranna 2 (Dalston)', 'London Fresh Supplies', 'Salad, Tomatoes, Onions, Peppers', 'Weekly', 'whatsapp', '+447700900001', NULL, (CURRENT_DATE + 2)::date, 'Pending'),
  ('Ranna 2 (Dalston)', 'Metro Wholesale Meats', 'Chicken, Lamb, Beef mince', 'Weekly', 'email', 'sales@metro.co.uk', (CURRENT_DATE - 7)::date, (CURRENT_DATE + 1)::date, 'Sent'),
  ('Ranna 1 (BOW)', 'Brixton Beverages Ltd', 'Still water, Sparkling, Juices', 'Fortnightly', 'email', 'orders@brixton.co.uk', NULL, (CURRENT_DATE + 5)::date, 'Pending'),
  ('Ranna 5 (Southwoodford)', 'CleanPro Supplies', 'Dishwasher tabs, Sanitiser, Blue cloths', 'Quarterly', 'whatsapp', '+447700900004', (CURRENT_DATE - 85)::date, (CURRENT_DATE + 5)::date, 'Pending'),
  ('Ranna 3 (Old Kent)', 'Spice Route Wholesale', 'Mixed spices, Basmati rice, Lentils', 'Fortnightly', 'whatsapp', '+447700900005', NULL, (CURRENT_DATE + 4)::date, 'Pending'),
  ('Ranna 4 (Walthamstow)', 'National Dairy Co', 'Milk (6x4L), Cream, Butter', 'Weekly', 'email', 'orders@dairy.co.uk', NULL, (CURRENT_DATE + 3)::date, 'Pending'),
  
  -- Completed Order History
  ('Ranna 2 (Dalston)', 'London Fresh Supplies', 'Salad, Tomatoes, Onions, Peppers', 'Weekly', 'whatsapp', '+447700900001', (CURRENT_DATE - 5)::date, NULL, 'Completed'),
  ('Ranna 2 (Dalston)', 'Metro Wholesale Meats', 'Chicken, Lamb, Beef mince', 'Weekly', 'email', 'sales@metro.co.uk', (CURRENT_DATE - 7)::date, NULL, 'Completed'),
  ('Ranna 1 (BOW)', 'Brixton Beverages Ltd', 'Still water, Sparkling, Juices', 'Fortnightly', 'email', 'orders@brixton.co.uk', (CURRENT_DATE - 14)::date, NULL, 'Completed'),
  ('Ranna 5 (Southwoodford)', 'CleanPro Supplies', 'Dishwasher tabs, Sanitiser, Blue cloths', 'Quarterly', 'whatsapp', '+447700900004', (CURRENT_DATE - 90)::date, NULL, 'Completed'),
  ('Ranna 3 (Old Kent)', 'Spice Route Wholesale', 'Mixed spices, Basmati rice, Lentils', 'Fortnightly', 'whatsapp', '+447700900005', (CURRENT_DATE - 12)::date, NULL, 'Completed'),
  ('Ranna 4 (Walthamstow)', 'National Dairy Co', 'Milk (6x4L), Cream, Butter', 'Weekly', 'email', 'orders@dairy.co.uk', (CURRENT_DATE - 4)::date, NULL, 'Completed'),
  ('Ranna 2 (Dalston)', 'Chef''s Choice Oils', 'Vegetable oil 20L, Olive oil 5L', 'Quarterly', 'email', 'trade@chefsoils.co.uk', (CURRENT_DATE - 60)::date, NULL, 'Completed'),
  ('Ranna 1 (BOW)', 'Packaging Direct', 'Takeaway boxes, Bags, Napkins, Cups', 'Fortnightly', 'email', 'orders@packaging.co.uk', (CURRENT_DATE - 5)::date, NULL, 'Completed'),
  ('All Branches', 'Uniform Supplier UK', 'Chef whites, Aprons, Caps', 'Annual', 'email', 'b2b@uniforms.co.uk', (CURRENT_DATE - 120)::date, NULL, 'Completed'),
  
  -- Cancelled orders
  ('Ranna 3 (Old Kent)', 'Spice Route Wholesale', 'Mixed spices, Basmati rice, Lentils', 'Fortnightly', 'whatsapp', '+447700900005', (CURRENT_DATE - 18)::date, NULL, 'Cancelled')
) AS tmp (branch, supplier, items, frequency, send_via, contact, last_ordered, next_due, status)
WHERE NOT EXISTS (SELECT 1 FROM public.stock_orders);
