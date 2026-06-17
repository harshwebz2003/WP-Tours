import { Router } from 'express';
import { authenticate, authorize } from '../../middleware/auth';
import {
  getHotels,
  getFeaturedHotels,
  getHotelBySlug,
  createHotel,
  updateHotel,
  deleteHotel,
} from './hotels.controller';

const router = Router();

// ─── Public Routes ────────────────────────────────────────────────

// GET /api/hotels
router.get('/', getHotels);

// GET /api/hotels/featured
router.get('/featured', getFeaturedHotels);

// GET /api/hotels/:slug
router.get('/:slug', getHotelBySlug);

// ─── Admin Routes ─────────────────────────────────────────────────

// POST /api/hotels
router.post('/', authenticate, authorize('ADMIN', 'SUPER_ADMIN'), createHotel);

// PUT /api/hotels/:id
router.put('/:id', authenticate, authorize('ADMIN', 'SUPER_ADMIN'), updateHotel);

// DELETE /api/hotels/:id
router.delete('/:id', authenticate, authorize('ADMIN', 'SUPER_ADMIN'), deleteHotel);

export default router;
