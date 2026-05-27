cat > /home/claude/restaurant-app/supabase/policies/rls_policies.sql << 'SQLEOF'
-- ============================================================
-- Row Level Security Policies
-- Run AFTER 001_initial_schema.sql
-- ============================================================

-- Enable RLS on all tables
ALTER TABLE public.profiles        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_items      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.favorites       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.banners         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_sessions   ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- Helper: is current user an admin?
-- ============================================================
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- ============================================================
-- PROFILES
-- ============================================================
CREATE POLICY "profiles_select_own" ON public.profiles
  FOR SELECT USING (id = auth.uid() OR public.is_admin());

CREATE POLICY "profiles_update_own" ON public.profiles
  FOR UPDATE USING (id = auth.uid());

CREATE POLICY "profiles_admin_all" ON public.profiles
  FOR ALL USING (public.is_admin());

-- ============================================================
-- CATEGORIES (public read, admin write)
-- ============================================================
CREATE POLICY "categories_public_read" ON public.categories
  FOR SELECT USING (TRUE);

CREATE POLICY "categories_admin_write" ON public.categories
  FOR ALL USING (public.is_admin());

-- ============================================================
-- MENU ITEMS (public read available items, admin full access)
-- ============================================================
CREATE POLICY "menu_items_public_read" ON public.menu_items
  FOR SELECT USING (is_available = TRUE OR public.is_admin());

CREATE POLICY "menu_items_admin_write" ON public.menu_items
  FOR ALL USING (public.is_admin());

-- ============================================================
-- ORDERS (customers see own orders, admin sees all)
-- ============================================================
CREATE POLICY "orders_select_own" ON public.orders
  FOR SELECT USING (customer_id = auth.uid() OR public.is_admin());

CREATE POLICY "orders_insert_own" ON public.orders
  FOR INSERT WITH CHECK (customer_id = auth.uid());

CREATE POLICY "orders_update_own_or_admin" ON public.orders
  FOR UPDATE USING (customer_id = auth.uid() OR public.is_admin());

CREATE POLICY "orders_admin_delete" ON public.orders
  FOR DELETE USING (public.is_admin());

-- ============================================================
-- ORDER ITEMS
-- ============================================================
CREATE POLICY "order_items_select" ON public.order_items
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.orders
      WHERE orders.id = order_items.order_id
        AND (orders.customer_id = auth.uid() OR public.is_admin())
    )
  );

CREATE POLICY "order_items_insert_own_order" ON public.order_items
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.orders
      WHERE orders.id = order_items.order_id
        AND orders.customer_id = auth.uid()
    )
  );

CREATE POLICY "order_items_admin_all" ON public.order_items
  FOR ALL USING (public.is_admin());

-- ============================================================
-- ORDER STATUS HISTORY
-- ============================================================
CREATE POLICY "order_history_select" ON public.order_status_history
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.orders
      WHERE orders.id = order_status_history.order_id
        AND (orders.customer_id = auth.uid() OR public.is_admin())
    )
  );

CREATE POLICY "order_history_admin_insert" ON public.order_status_history
  FOR INSERT WITH CHECK (public.is_admin());

-- ============================================================
-- REVIEWS
-- ============================================================
CREATE POLICY "reviews_public_read_visible" ON public.reviews
  FOR SELECT USING (is_visible = TRUE OR customer_id = auth.uid() OR public.is_admin());

CREATE POLICY "reviews_insert_own" ON public.reviews
  FOR INSERT WITH CHECK (customer_id = auth.uid());

CREATE POLICY "reviews_update_own" ON public.reviews
  FOR UPDATE USING (customer_id = auth.uid() OR public.is_admin());

CREATE POLICY "reviews_delete_own_or_admin" ON public.reviews
  FOR DELETE USING (customer_id = auth.uid() OR public.is_admin());

-- ============================================================
-- FAVORITES
-- ============================================================
CREATE POLICY "favorites_select_own" ON public.favorites
  FOR SELECT USING (customer_id = auth.uid() OR public.is_admin());

CREATE POLICY "favorites_insert_own" ON public.favorites
  FOR INSERT WITH CHECK (customer_id = auth.uid());

CREATE POLICY "favorites_delete_own" ON public.favorites
  FOR DELETE USING (customer_id = auth.uid() OR public.is_admin());

-- ============================================================
-- BANNERS (public read active, admin full)
-- ============================================================
CREATE POLICY "banners_public_read_active" ON public.banners
  FOR SELECT USING (
    (is_active = TRUE AND (expires_at IS NULL OR expires_at > NOW()))
    OR public.is_admin()
  );

CREATE POLICY "banners_admin_all" ON public.banners
  FOR ALL USING (public.is_admin());

-- ============================================================
-- CHAT SESSIONS
-- ============================================================
CREATE POLICY "chat_sessions_own" ON public.chat_sessions
  FOR ALL USING (customer_id = auth.uid() OR public.is_admin());

-- ============================================================
-- Storage: menu-images bucket policies
-- (Run these after creating the bucket in Storage UI)
-- ============================================================
-- Allow admins to upload images:
-- INSERT INTO storage.buckets (id, name, public) VALUES ('menu-images', 'menu-images', true)
-- ON CONFLICT DO NOTHING;

CREATE POLICY "menu_images_public_read"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'menu-images');

CREATE POLICY "menu_images_admin_upload"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'menu-images' AND public.is_admin());

CREATE POLICY "menu_images_admin_update"
  ON storage.objects FOR UPDATE
  USING (bucket_id = 'menu-images' AND public.is_admin());

CREATE POLICY "menu_images_admin_delete"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'menu-images' AND public.is_admin());
SQLEOF