import { Router } from 'express';
import { authenticate, authorize } from '../../middleware/auth';
import {
  getAnalyticsSummary,
  getUsers,
  getUserById,
  updateUserRole,
  deactivateUser,
  getCmsPages,
  getCmsPageByKey,
  updateCmsPage,
} from './admin.controller';

const router = Router();

// Protect all admin routes with auth and role validation
router.use(authenticate);
router.use(authorize('ADMIN', 'SUPER_ADMIN'));

// Analytics
router.get('/analytics', getAnalyticsSummary);

// User Management
router.get('/users', getUsers);
router.get('/users/:id', getUserById);
router.put('/users/:id/role', updateUserRole);
router.patch('/users/:id/status', deactivateUser);

// CMS Content Management
router.get('/cms', getCmsPages);
router.get('/cms/:key', getCmsPageByKey);
router.put('/cms/:key', updateCmsPage);

export default router;
