const express = require('express');
const { body } = require('express-validator');
const {
  getCrops,
  getCropById,
  createCrop,
  updateCrop,
  deleteCrop,
  getMyFarmerCrops,
} = require('../controllers/cropController');
const { authenticate, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

// Validation rules
const createCropValidation = [
  body('cropName').notEmpty().withMessage('Crop name is required'),
  body('quantityAvailable').isFloat({ min: 0 }).withMessage('Quantity must be a positive number'),
  body('pricePerUnit').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  body('harvestDate').isISO8601().withMessage('Valid harvest date is required'),
  body('location').notEmpty().withMessage('Location is required'),
];

const updateCropValidation = [
  body('cropName').optional().notEmpty().withMessage('Crop name cannot be empty'),
  body('quantityAvailable').optional().isFloat({ min: 0 }).withMessage('Quantity must be a positive number'),
  body('pricePerUnit').optional().isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  body('harvestDate').optional().isISO8601().withMessage('Valid harvest date is required'),
  body('location').optional().notEmpty().withMessage('Location cannot be empty'),
];

// Public routes
router.get('/', getCrops);
router.get('/:id', getCropById);

// Farmer-only routes
router.post('/', authenticate, authorize('FARMER'), createCropValidation, validate, createCrop);
router.put('/:id', authenticate, authorize('FARMER'), updateCropValidation, validate, updateCrop);
router.delete('/:id', authenticate, authorize('FARMER'), deleteCrop);
router.get('/farmer/my-crops', authenticate, authorize('FARMER'), getMyFarmerCrops);

module.exports = router;
