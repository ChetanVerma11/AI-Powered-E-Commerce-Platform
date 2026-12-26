import express from 'express';
import {
  getAdminDashboard,
  getAdminProducts,
  getAdminOrders,
  updateOrderStatus,
  getAdminUsers,
  updateUserRoleOrStatus,
  updateInventoryStock,
  getAdminCategories,
} from '../controllers/adminController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();
router.use(protect, authorize('admin'));

router.get('/dashboard', getAdminDashboard);
router.get('/products', getAdminProducts);
router.get('/categories', getAdminCategories);
router.get('/orders', getAdminOrders);
router.put('/orders/:id/status', updateOrderStatus);
router.get('/users', getAdminUsers);
router.put('/users/:id', updateUserRoleOrStatus);
router.put('/inventory/:id', updateInventoryStock);

export default router;
