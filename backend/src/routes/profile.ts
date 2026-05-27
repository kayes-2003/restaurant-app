
tee /home/claude/restaurant-app/backend/src/routes/profile.ts > /dev/null << 'EOF'
import { Router } from 'express';
import { requireAuth } from '../middleware/auth';
import { getProfile, updateProfile, getFavorites, toggleFavorite, getReviews, createReview } from '../controllers/profileController';

const router = Router();
router.use(requireAuth);
router.get('/', getProfile);
router.put('/', updateProfile);
router.get('/favorites', getFavorites);
router.post('/favorites/:menuItemId', toggleFavorite);
router.delete('/favorites/:menuItemId', toggleFavorite);
router.get('/reviews', getReviews);
router.post('/reviews', createReview);
export default router;
EOF

echo "routes done"