import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import {
  getNotifications,
  markAsRead,
  markAllAsRead,
} from './notifications.controller';

const router = Router();

// Protect all routes
router.use(authenticate);

// GET /api/notifications
router.get('/', getNotifications);

// POST /api/notifications/read-all
router.post('/read-all', markAllAsRead);

// PATCH /api/notifications/:id/read
router.patch('/:id/read', markAsRead);

export default router;
