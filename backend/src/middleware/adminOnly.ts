
tee /home/claude/restaurant-app/backend/src/middleware/adminOnly.ts > /dev/null << 'EOF'
import { Request, Response, NextFunction } from 'express';

export function adminOnly(req: Request, res: Response, next: NextFunction) {
  const user = (req as any).user;
  if (!user || user.role !== 'admin') {
    res.status(403).json({ error: 'Admin access required' }); return;
  }
  next();
}
EOF