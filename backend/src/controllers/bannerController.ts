

tee /home/claude/restaurant-app/backend/src/controllers/bannerController.ts > /dev/null << 'EOF'
import { Request, Response } from 'express';
import { supabaseAdmin } from '../services/supabaseAdmin';

export async function getActiveBanners(req: Request, res: Response) {
  try {
    const { data, error } = await supabaseAdmin
      .from('banners')
      .select('*')
      .eq('is_active', true)
      .or('expires_at.is.null,expires_at.gt.' + new Date().toISOString())
      .order('priority', { ascending: false });
    if (error) throw error;
    res.json(data);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

export async function getAllBanners(req: Request, res: Response) {
  try {
    const { data, error } = await supabaseAdmin.from('banners').select('*').order('created_at', { ascending: false });
    if (error) throw error;
    res.json(data);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

export async function createBanner(req: Request, res: Response) {
  try {
    const createdBy = (req as any).user.id;
    const { data, error } = await supabaseAdmin.from('banners').insert({ ...req.body, created_by: createdBy }).select().single();
    if (error) throw error;
    res.status(201).json(data);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

export async function updateBanner(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const { data, error } = await supabaseAdmin.from('banners').update(req.body).eq('id', id).select().single();
    if (error) throw error;
    res.json(data);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

export async function deleteBanner(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const { error } = await supabaseAdmin.from('banners').delete().eq('id', id);
    if (error) throw error;
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}
EOF



