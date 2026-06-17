import { Router } from 'express';
import { authenticate, authorize } from '../../middleware/auth';
import {
  getDestinations,
  getFeaturedDestinations,
  getDestinationBySlug,
  createDestination,
  updateDestination,
  deleteDestination,
  toggleDestination,
} from './destinations.controller';

const router = Router();

// ─── Public Routes ────────────────────────────────────────────────

// GET /api/destinations
router.get('/', getDestinations);

// GET /api/destinations/featured
router.get('/featured', getFeaturedDestinations);

// GET /api/destinations/:slug
router.get('/:slug', getDestinationBySlug);

// ─── Admin Routes ─────────────────────────────────────────────────

// POST /api/destinations
router.post('/', authenticate, authorize('ADMIN', 'SUPER_ADMIN'), createDestination);

// PUT /api/destinations/:id
router.put('/:id', authenticate, authorize('ADMIN', 'SUPER_ADMIN'), updateDestination);

// DELETE /api/destinations/:id
router.delete('/:id', authenticate, authorize('ADMIN', 'SUPER_ADMIN'), deleteDestination);

// PATCH /api/destinations/:id/toggle
router.patch('/:id/toggle', authenticate, authorize('ADMIN', 'SUPER_ADMIN'), toggleDestination);

export default router;
