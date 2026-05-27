tee /home/claude/restaurant-app/backend/src/middleware/auth.ts > /dev/null << 'EOF'
import { Request, Response, NextFunction } from 'express';
import { supabaseAdmin } from '../services/supabaseAdmin';

export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      res.status(401).json({ error: 'No token provided' }); return;
    }
    const token = authHeader.split(' ')[1];
    const { data: { user }, error } = await supabaseAdmin.auth.getUser(token);
    if (error || !user) { res.status(401).json({ error: 'Invalid token' }); return; }
    const { data: profile } = await supabaseAdmin.from('profiles').select('role, full_name').eq('id', user.id).single();
    (req as any).user = { id: user.id, email: user.email, role: profile?.role || 'customer', full_name: profile?.full_name };
    next();
  } catch (error) {
    res.status(401).json({ error: 'Authentication failed' });
  }
}
EOF