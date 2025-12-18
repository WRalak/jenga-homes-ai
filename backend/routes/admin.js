const express = require('express');
const router = express.Router();
const {
  getDashboardStats,
  getPendingApprovals,
  approveProperty,
  verifyAgent,
  getUsers,
  updateUserStatus,
  getFraudAlerts
} = require('../controllers/adminController');
const adminAuth = require('../middleware/adminAuth');

// All routes require admin authentication
router.use(adminAuth);

// Dashboard
router.get('/stats', getDashboardStats);
router.get('/pending-approvals', getPendingApprovals);

// Property Management
router.put('/properties/:id/approve', approveProperty);
router.put('/properties/:id/suspend', async (req, res) => {
  // Suspend property logic
});

// Agent Management
router.put('/agents/:id/verify', verifyAgent);
router.get('/agents/pending', async (req, res) => {
  // Get pending agents logic
});

// User Management
router.get('/users', getUsers);
router.get('/users/:id', async (req, res) => {
  // Get single user details
});
router.put('/users/:id/status', updateUserStatus);
router.put('/users/:id/role', async (req, res) => {
  // Update user role logic
});

// Fraud Detection
router.get('/fraud-alerts', getFraudAlerts);
router.post('/fraud-alerts/:id/investigate', async (req, res) => {
  // Mark fraud alert as investigated
});

// Subscription Management
router.get('/subscriptions', async (req, res) => {
  // Get all subscriptions
});
router.get('/transactions', async (req, res) => {
  // Get all transactions
});

// Reports
router.get('/reports/properties', async (req, res) => {
  // Property reports
});
router.get('/reports/revenue', async (req, res) => {
  // Revenue reports
});
router.get('/reports/users', async (req, res) => {
  // User growth reports
});

// Settings
router.put('/settings', async (req, res) => {
  // Update platform settings
});

module.exports = router;