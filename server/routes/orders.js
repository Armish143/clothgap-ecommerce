import express from 'express';
import { createOrder, getMyOrders, getOrderById, getOrders, updateOrderStatus, deleteOrder } from '../controllers/orderController.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = express.Router();

// Every order route needs a logged-in user.
router.use(protect);

// Customer
router.post('/', createOrder);
router.get('/mine', getMyOrders);
router.get('/:id', getOrderById); // owner or admin, checked in the controller

// Admin
router.get('/', adminOnly, getOrders);
router.put('/:id/status', adminOnly, updateOrderStatus);
router.delete('/:id', adminOnly, deleteOrder);

export default router;
