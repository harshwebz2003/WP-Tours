import { Router } from 'express';
import { authenticate, authorize } from '../../middleware/auth';
import {
  getTransports,
  getTransportById,
  createTransport,
  updateTransport,
  deleteTransport,
} from './transport.controller';

const router = Router();

// ─── Public Routes ────────────────────────────────────────────────

// GET /api/transport
router.get('/', getTransports);

// GET /api/transport/:id
router.get('/:id', getTransportById);

// ─── Admin Routes ─────────────────────────────────────────────────

// POST /api/transport
router.post('/', authenticate, authorize('ADMIN', 'SUPER_ADMIN'), createTransport);

// PUT /api/transport/:id
router.put('/:id', authenticate, authorize('ADMIN', 'SUPER_ADMIN'), updateTransport);

// DELETE /api/transport/:id
router.delete('/:id', authenticate, authorize('ADMIN', 'SUPER_ADMIN'), deleteTransport);

export default router;
