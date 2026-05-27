

tee /home/claude/restaurant-app/backend/src/controllers/profileController.ts > /dev/null << 'EOF'
import { Request, Response } from 'express';
import { supabaseAdmin } from '../services/supabaseAdmin';

export async function getProfile(req: Request, res: Response) {
  try {
    const customerId = (req as any).user.id;
    const { data, error } = await supabaseAdmin.from('profiles').select('*').eq('id', customerId).single();
    if (error) throw error;
    res.json(data);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

export async function updateProfile(req: Request, res: Response) {
  try {
    const customerId = (req as any).user.id;
    const { full_name, phone, address, avatar_url } = req.body;
    const { data, error } = await supabaseAdmin
      .from('profiles')
      .update({ full_name, phone, address, avatar_url })
      .eq('id', customerId)
      .select()
      .single();
    if (error) throw error;
    res.json(data);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

export async function getFavorites(req: Request, res: Response) {
  try {
    const customerId = (req as any).user.id;
    const { data, error } = await supabaseAdmin
      .from('favorites')
      .select('*, menu_items(*, categories(name))')
      .eq('customer_id', customerId);
    if (error) throw error;
    res.json(data);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

export async function toggleFavorite(req: Request, res: Response) {
  try {
    const customerId = (req as any).user.id;
    const { menuItemId } = req.params;
    const { data: existing } = await supabaseAdmin
      .from('favorites').select('id').eq('customer_id', customerId).eq('menu_item_id', menuItemId).single();
    if (existing) {
      await supabaseAdmin.from('favorites').delete().eq('id', existing.id);
      res.json({ favorited: false });
    } else {
      await supabaseAdmin.from('favorites').insert({ customer_id: customerId, menu_item_id: menuItemId });
      res.json({ favorited: true });
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

export async function getReviews(req: Request, res: Response) {
  try {
    const customerId = (req as any).user.id;
    const { data, error } = await supabaseAdmin
      .from('reviews')
      .select('*, menu_items(name, image_url)')
      .eq('customer_id', customerId)
      .order('created_at', { ascending: false });
    if (error) throw error;
    res.json(data);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

export async function createReview(req: Request, res: Response) {
  try {
    const customerId = (req as any).user.id;
    const { menu_item_id, order_id, rating, comment } = req.body;
    const { data, error } = await supabaseAdmin
      .from('reviews')
      .upsert({ customer_id: customerId, menu_item_id, order_id, rating, comment }, { onConflict: 'customer_id,menu_item_id' })
      .select()
      .single();
    if (error) throw error;
    res.status(201).json(data);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}
EOF

echo "All controllers written"