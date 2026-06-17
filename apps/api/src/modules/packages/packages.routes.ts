import { Router } from 'express';
import { authenticate, authorize } from '../../middleware/auth';
import {
  getPackages,
  getFeaturedPackages,
  getCategories,
  getPackageBySlug,
  createPackage,
  updatePackage,
  deletePackage,
} from './packages.controller';

const router = Router();

// ─── Public Routes ────────────────────────────────────────────────

// GET /api/packages
router.get('/', getPackages);

// GET /api/packages/featured
router.get('/featured', getFeaturedPackages);

// GET /api/packages/categories
router.get('/categories', getCategories);

// GET /api/packages/:slug
router.get('/:slug', getPackageBySlug);

// ─── Admin Routes ─────────────────────────────────────────────────

// POST /api/packages
router.post('/', authenticate, authorize('ADMIN', 'SUPER_ADMIN'), createPackage);

// PUT /api/packages/:id
router.put('/:id', authenticate, authorize('ADMIN', 'SUPER_ADMIN'), updatePackage);

// DELETE /api/packages/:id
router.delete('/:id', authenticate, authorize('ADMIN', 'SUPER_ADMIN'), deletePackage);

export default router;
