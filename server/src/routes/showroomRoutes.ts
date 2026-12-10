import { Router } from 'express';
import { getShowrooms, getShowroomById, createShowroom, updateShowroom, deleteShowroom } from '../controllers/showroomController';
import { protect, authorize } from '../middleware/auth';

const router = Router();

router.route('/')
  .get(getShowrooms)
  .post(protect, authorize('admin', 'staff'), createShowroom);

router.route('/:id')
  .get(getShowroomById)
  .put(protect, authorize('admin', 'staff'), updateShowroom)
  .delete(protect, authorize('admin', 'staff'), deleteShowroom);

export default router;
