const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  getPlans,
  createSubscription,
  cancelSubscription,
  getMySubscription,
  updateSubscription,
  getPaymentMethods,
  createPaymentIntent,
  handleMpesaCallback,
  handleStripeWebhook
} = require('../controllers/subscriptionController');

// Public routes
router.get('/plans', getPlans);
router.post('/stripe-webhook', handleStripeWebhook);
router.post('/mpesa-callback', handleMpesaCallback);

// Protected routes
router.use(protect);
router.get('/my-subscription', getMySubscription);
router.get('/payment-methods', getPaymentMethods);
router.post('/create-payment-intent', createPaymentIntent);
router.post('/subscribe', createSubscription);
router.put('/update', updateSubscription);
router.post('/cancel', cancelSubscription);

// Admin routes (for testing/webhook simulation)
router.post('/test/mpesa', async (req, res) => {
  // Test M-Pesa webhook
});

module.exports = router;