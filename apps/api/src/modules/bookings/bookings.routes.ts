import { Router } from 'express';
import { authenticate, authorize } from '../../middleware/auth';
import {
  createBooking,
  getUserBookings,
  getBookingById,
  cancelBooking,
  getAllBookings,
  updateBookingStatus,
} from './bookings.controller';

const router = Router();

// All booking routes require authentication
router.use(authenticate);

// ─── User Routes ──────────────────────────────────────────────────

// POST /api/bookings
router.post('/', createBooking);

// GET /api/bookings (user's own bookings)
router.get('/', getUserBookings);

// ─── Admin Routes ─────────────────────────────────────────────────

// GET /api/bookings/all (all bookings — admin only)
router.get('/all', authorize('ADMIN', 'SUPER_ADMIN'), getAllBookings);

// ─── Shared Routes ────────────────────────────────────────────────

// GET /api/bookings/:id
router.get('/:id', getBookingById);

// POST /api/bookings/:id/cancel
router.post('/:id/cancel', cancelBooking);

// PUT /api/bookings/:id/status (admin only)
router.put('/:id/status', authorize('ADMIN', 'SUPER_ADMIN'), updateBookingStatus);

export default router;
