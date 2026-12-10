import { Router } from 'express';
import { 
  applyPromotion, 
  getPromotions, 
  createPromotion, 
  updatePromotion, 
  deletePromotion 
} from '../controllers/promotionController';
import { protect, authorize } from '../middleware/auth';

const router = Router();

// Public route to apply a coupon
router.post('/apply', applyPromotion);

// Admin/Staff routes for CRUD promotions
router.route('/')
  .get(protect, authorize('admin', 'staff'), getPromotions)
  .post(protect, authorize('admin', 'staff'), createPromotion);

router.route('/:id')
  .put(protect, authorize('admin', 'staff'), updatePromotion)
  .delete(protect, authorize('admin', 'staff'), deletePromotion);

export default router;
