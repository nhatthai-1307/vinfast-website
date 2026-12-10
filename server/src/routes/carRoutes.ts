import { Router } from 'express';
import { getCars, getCarBySlug, createCar, updateCar, deleteCar, toggleFavorite, getFavorites } from '../controllers/carController';
import { protect, authorize } from '../middleware/auth';

const router = Router();

router.route('/')
  .get(getCars)
  .post(protect, authorize('admin', 'staff'), createCar);

router.route('/favorites')
  .get(protect, getFavorites);

router.route('/:slug')
  .get(getCarBySlug);

router.route('/:id/favorite')
  .post(protect, toggleFavorite);

router.route('/:id')
  .put(protect, authorize('admin', 'staff'), updateCar)
  .delete(protect, authorize('admin', 'staff'), deleteCar);

export default router;
