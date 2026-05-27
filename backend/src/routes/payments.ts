tee /home/claude/restaurant-app/backend/src/routes/payments.ts > /dev/null << 'EOF'
import { Router } from 'express';
import express from 'express';
import { requireAuth } from '../middleware/auth';
import { createSession, handleWebhook } from '../controllers/paymentController';

const router = Router();
router.post('/webhook', express.raw({ type: 'application/json' }), handleWebhook);
router.post('/create-session', requireAuth, createSession);
export default router;
EOF