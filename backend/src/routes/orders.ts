tee /home/claude/restaurant-app/backend/src/routes/orders.ts > /dev/null << 'EOF'
import { Router } from 'express';
import { requireAuth } from '../middleware/auth';
import { adminOnly } from '../middleware/adminOnly';
import { getOrders, getOrder, createOrder, updateOrderStatus } from '../controllers/orderController';

const router = Router();
router.use(requireAuth);
router.get('/', getOrders);
router.post('/', createOrder);
router.get('/:id', getOrder);
router.patch('/:id/status', adminOnly, updateOrderStatus);
export default router;
EOF