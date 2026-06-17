import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import {
  getMe,
  updateMe,
  getDashboard,
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  getWishlist,
  addToWishlist,
  removeFromWishlist,
} from './users.controller';

const router = Router();

// All user routes require authentication
router.use(authenticate);

// GET /api/users/me
router.get('/me', getMe);

// PUT /api/users/me
router.put('/me', updateMe);

// GET /api/users/dashboard
router.get('/dashboard', getDashboard);

// GET /api/users/notifications
router.get('/notifications', getNotifications);

// PUT /api/users/notifications/read-all
router.put('/notifications/read-all', markAllNotificationsRead);

// PUT /api/users/notifications/:id/read
router.put('/notifications/:id/read', markNotificationRead);

// GET /api/users/wishlist
router.get('/wishlist', getWishlist);

// POST /api/users/wishlist
router.post('/wishlist', addToWishlist);

// DELETE /api/users/wishlist/:id
router.delete('/wishlist/:id', removeFromWishlist);

export default router;
