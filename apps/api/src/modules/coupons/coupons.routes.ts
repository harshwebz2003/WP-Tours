import { Router } from 'express';
import { authenticate, authorize } from '../../middleware/auth';
import {
  validateCoupon,
  getCoupons,
  createCoupon,
  updateCoupon,
  deleteCoupon,
} from './coupons.controller';

const router = Router();

// Public: POST /api/coupons/validate
router.post('/validate', validateCoupon);

// Admin only: GET /, POST /, PUT /:id, DELETE /:id
router.get('/', authenticate, authorize('ADMIN', 'SUPER_ADMIN'), getCoupons);
router.post('/', authenticate, authorize('ADMIN', 'SUPER_ADMIN'), createCoupon);
router.put('/:id', authenticate, authorize('ADMIN', 'SUPER_ADMIN'), updateCoupon);
router.delete('/:id', authenticate, authorize('ADMIN', 'SUPER_ADMIN'), deleteCoupon);

export default router;
