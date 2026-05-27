
tee /home/claude/restaurant-app/backend/src/middleware/errorHandler.ts > /dev/null << 'EOF'
import { Request, Response, NextFunction } from 'express';

export function errorHandler(err: any, req: Request, res: Response, next: NextFunction) {
  console.error(err.stack);
  const status = err.status || err.statusCode || 500;
  const message = err.message || 'Internal server error';
  res.status(status).json({ error: message });
}
EOF

echo "middleware done"