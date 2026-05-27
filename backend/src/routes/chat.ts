tee /home/claude/restaurant-app/backend/src/routes/chat.ts > /dev/null << 'EOF'
import { Router } from 'express';
import { requireAuth } from '../middleware/auth';
import { sendMessage, getChatHistory, clearChatHistory } from '../controllers/chatController';

const router = Router();
router.use(requireAuth);
router.post('/message', sendMessage);
router.get('/history', getChatHistory);
router.delete('/history', clearChatHistory);
export default router;
EOF