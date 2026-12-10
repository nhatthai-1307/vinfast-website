import express from 'express';
import {
  getArticles,
  getArticleBySlug,
  getRelatedArticles,
  createArticle,
  getAllArticlesAdmin,
  updateArticle,
  deleteArticle
} from '../controllers/articleController';
import { protect, authorize } from '../middleware/auth';

const router = express.Router();

router.get('/', getArticles);

// Admin routes (placed before /:slug to avoid route collision)
router.get('/admin/all', protect, authorize('admin', 'staff'), getAllArticlesAdmin);
router.post('/', protect, authorize('admin', 'staff'), createArticle);
router.put('/:id', protect, authorize('admin', 'staff'), updateArticle);
router.delete('/:id', protect, authorize('admin', 'staff'), deleteArticle);

router.get('/:slug', getArticleBySlug);
router.get('/:slug/related', getRelatedArticles);

export default router;
