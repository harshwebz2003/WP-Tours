import { Router } from 'express';
import { authenticate, authorize } from '../../middleware/auth';
import { uploadSingle, uploadMultiple } from '../../middleware/upload';
import {
  getMedia,
  uploadSingleMedia,
  uploadMultipleMedia,
  deleteMedia,
} from './media.controller';

const router = Router();

// Admin-only routes for media management
router.get('/', authenticate, authorize('ADMIN', 'SUPER_ADMIN'), getMedia);

// Single upload: POST /api/media/upload
router.post(
  '/upload',
  authenticate,
  authorize('ADMIN', 'SUPER_ADMIN'),
  uploadSingle('file', 'general'),
  uploadSingleMedia
);

// Multiple upload: POST /api/media/upload/multiple
router.post(
  '/upload/multiple',
  authenticate,
  authorize('ADMIN', 'SUPER_ADMIN'),
  uploadMultiple('files', 'general', 10),
  uploadMultipleMedia
);

// Delete media: DELETE /api/media/:id
router.delete('/:id', authenticate, authorize('ADMIN', 'SUPER_ADMIN'), deleteMedia);

export default router;
