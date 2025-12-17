const express = require('express');
const router = express.Router();
const {
  getProperties,
  getProperty,
  createProperty,
  updateProperty,
  deleteProperty,
  getMyProperties,
  getSimilarProperties,
  getPropertyStats,
  toggleFeatured
} = require('../controllers/propertyController');
const { protect, authorize } = require('../middleware/auth');
const { uploadImages } = require('../middleware/uploadMiddleware');

// Public routes
router.get('/', getProperties);
router.get('/:id', getProperty);
router.get('/:id/similar', getSimilarProperties);

// Protected routes
router.get('/my/properties', protect, getMyProperties);
router.get('/my/stats', protect, getPropertyStats);
router.post('/', protect, uploadImages, createProperty);
router.put('/:id', protect, uploadImages, updateProperty);
router.delete('/:id', protect, deleteProperty);
router.put('/:id/featured', protect, toggleFeatured);

// Admin routes
router.put('/:id/status', protect, authorize('admin'), async (req, res) => {
  // Admin status update logic
});

module.exports = router;