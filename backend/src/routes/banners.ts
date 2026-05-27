tee /home/claude/restaurant-app/backend/src/routes/banners.ts > /dev/null << 'EOF'
import { Router } from 'express';
import { requireAuth } from '../middleware/auth';
import { adminOnly } from '../middleware/adminOnly';
import { getActiveBanners, getAllBanners, createBanner, updateBanner, deleteBanner } from '../controllers/bannerController';

const router = Router();
router.get('/', getActiveBanners);
router.get('/all', requireAuth, adminOnly, getAllBanners);
router.post('/', requireAuth, adminOnly, createBanner);
router.put('/:id', requireAuth, adminOnly, updateBanner);
router.delete('/:id', requireAuth, adminOnly, deleteBanner);
export default router;
EOF