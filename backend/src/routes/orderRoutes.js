const express = require('express');
const { body } = require('express-validator');
const {
  createOrder,
  getOrders,
  getOrderById,
  updateOrderStatus,
  cancelOrder,
} = require('../controllers/orderController');
const { authenticate, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

// Validation rules
const createOrderValidation = [
  body('items').isArray({ min: 1 }).withMessage('Order must contain at least one item'),
  body('items.*.cropId').notEmpty().withMessage('Crop ID is required for each item'),
  body('items.*.quantity').isFloat({ min: 0.01 }).withMessage('Quantity must be greater than 0'),
  body('deliveryAddress').notEmpty().withMessage('Delivery address is required'),
];

const updateStatusValidation = [
  body('status')
    .isIn(['PLACED', 'CONFIRMED', 'PICKED_UP', 'DELIVERED', 'CANCELLED'])
    .withMessage('Invalid order status'),
];

// All routes require authentication
router.use(authenticate);

// Customer routes
router.post('/', authorize('CUSTOMER'), createOrderValidation, validate, createOrder);
router.delete('/:id', authorize('CUSTOMER'), cancelOrder);

// Farmer and Delivery Partner routes
router.put(
  '/:id/status',
  authorize('FARMER', 'DELIVERY_PARTNER'),
  updateStatusValidation,
  validate,
  updateOrderStatus
);

// All authenticated users can view orders (filtered by role)
router.get('/', getOrders);
router.get('/:id', getOrderById);

module.exports = router;
