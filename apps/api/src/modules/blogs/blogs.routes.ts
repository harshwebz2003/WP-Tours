import { Router } from 'express';
import { authenticate, authorize, optionalAuth } from '../../middleware/auth';
import {
  getBlogs,
  getBlogBySlug,
  getFeaturedBlogs,
  getBlogTags,
  createBlog,
  updateBlog,
  publishBlog,
  deleteBlog,
} from './blogs.controller';

const router = Router();

// Public routes (GET)
router.get('/', getBlogs);
router.get('/featured', getFeaturedBlogs);
router.get('/tags', getBlogTags);
router.get('/:slug', optionalAuth, getBlogBySlug);

// Admin-only routes
router.post('/', authenticate, authorize('ADMIN', 'SUPER_ADMIN'), createBlog);
router.put('/:id', authenticate, authorize('ADMIN', 'SUPER_ADMIN'), updateBlog);
router.patch('/:id/publish', authenticate, authorize('ADMIN', 'SUPER_ADMIN'), publishBlog);
router.delete('/:id', authenticate, authorize('ADMIN', 'SUPER_ADMIN'), deleteBlog);

export default router;
