
tee /home/claude/restaurant-app/backend/src/controllers/menuController.ts > /dev/null << 'EOF'
import { Request, Response } from 'express';
import { supabaseAdmin } from '../services/supabaseAdmin';
import { stripe } from '../services/stripeService';

export async function getMenuItems(req: Request, res: Response) {
  try {
    const { category, search, vegetarian, available } = req.query;
    let query = supabaseAdmin
      .from('menu_items')
      .select('*, categories(id, name, slug)')
      .order('sort_order');
    if (category) query = query.eq('categories.slug', category as string);
    if (search) query = query.ilike('name', `%${search}%`);
    if (vegetarian === 'true') query = query.eq('is_vegetarian', true);
    if (available !== 'false') query = query.eq('is_available', true);
    const { data, error } = await query;
    if (error) throw error;
    res.json(data);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

export async function getMenuItem(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const { data, error } = await supabaseAdmin
      .from('menu_items')
      .select('*, categories(id, name, slug), reviews(rating, comment, created_at, profiles(full_name))')
      .eq('id', id)
      .single();
    if (error) throw error;
    if (!data) { res.status(404).json({ error: 'Item not found' }); return; }
    res.json(data);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

export async function createMenuItem(req: Request, res: Response) {
  try {
    const body = req.body;
    const { data, error } = await supabaseAdmin.from('menu_items').insert(body).select().single();
    if (error) throw error;
    res.status(201).json(data);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

export async function updateMenuItem(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const { data, error } = await supabaseAdmin.from('menu_items').update(req.body).eq('id', id).select().single();
    if (error) throw error;
    res.json(data);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

export async function deleteMenuItem(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const { error } = await supabaseAdmin.from('menu_items').delete().eq('id', id);
    if (error) throw error;
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

export async function getCategories(req: Request, res: Response) {
  try {
    const { data, error } = await supabaseAdmin.from('categories').select('*').order('sort_order');
    if (error) throw error;
    res.json(data);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}
EOF


