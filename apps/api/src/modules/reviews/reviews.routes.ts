import { Router } from 'express';
import { authenticate, authorize } from '../../middleware/auth';
import {
  getReviews,
  createReview,
  approveReview,
  deleteReview,
  getPendingReviews,
} from './reviews.controller';

const router = Router();

// Public: GET /api/reviews
router.get('/', getReviews);

// Auth: POST /api/reviews, DELETE /api/reviews/:id (for user deleting own review)
router.post('/', authenticate, createReview);
router.delete('/:id', authenticate, deleteReview);

// Admin: GET /api/reviews/pending, PUT /api/reviews/:id/approve, DELETE /api/reviews/:id (admin delete override)
router.get('/pending', authenticate, authorize('ADMIN', 'SUPER_ADMIN'), getPendingReviews);
router.put('/:id/approve', authenticate, authorize('ADMIN', 'SUPER_ADMIN'), approveReview);

export default router;
