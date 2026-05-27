tee /home/claude/restaurant-app/backend/src/routes/menu.ts > /dev/null << 'EOF'
import { Router } from 'express';
import { requireAuth } from '../middleware/auth';
import { adminOnly } from '../middleware/adminOnly';
import { getMenuItems, getMenuItem, createMenuItem, updateMenuItem, deleteMenuItem, getCategories } from '../controllers/menuController';

const router = Router();
router.get('/', getMenuItems);
router.get('/categories', getCategories);
router.get('/:id', getMenuItem);
router.post('/', requireAuth, adminOnly, createMenuItem);
router.put('/:id', requireAuth, adminOnly, updateMenuItem);
router.delete('/:id', requireAuth, adminOnly, deleteMenuItem);
export default router;
EOF