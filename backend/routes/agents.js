const express = require('express');
const router = express.Router();
const {
  getAgents,
  getAgent,
  getAgentProperties,
  getAgentReviews,
  createAgent,
  updateAgent,
  deleteAgent,
  getAgentDashboard,
  getAgentVerification,
  uploadAgentDocument,
  updateAgentVerification,
  getAgentActivities,
  sendAgentMessage,
  toggleAgentFavorite,
  updateAgentStats,
  getAgentContacts,
  getAgentAnalytics,
  searchAgents,
  getFeaturedAgents,
  getAgentRecommendations,
  exportAgentData,
  bulkUpdateAgents
} = require('../controllers/agentController');
const { protect, authorize } = require('../middleware/auth');
const { uploadImages, uploadDocuments } = require('../middleware/uploadMiddleware');
const { validateAgent, validateAgentUpdate, validateContactForm } = require('../middleware/validationMiddleware');

// Public routes
router.get('/', getAgents);
router.get('/search', searchAgents);
router.get('/featured', getFeaturedAgents);
router.get('/recommendations', getAgentRecommendations);
router.get('/:id', getAgent);
router.get('/:id/properties', getAgentProperties);
router.get('/:id/reviews', getAgentReviews);
router.get('/:id/verification', getAgentVerification);
router.get('/:id/analytics', getAgentAnalytics);

// Contact agent (public but rate-limited)
router.post('/:id/contact', validateContactForm, sendAgentMessage);

// Protected routes (require authentication)
router.use(protect);

// User-specific routes
router.post('/:id/favorite', toggleAgentFavorite);
router.get('/user/favorites', async (req, res) => {
  // Get user's favorite agents
});

// Agent-specific routes (agent or admin only)
router.post('/', authorize('agent'), validateAgent, createAgent);
router.put('/:id', authorize('agent', 'admin'), validateAgentUpdate, updateAgent);
router.delete('/:id', authorize('agent', 'admin'), deleteAgent);
router.get('/:id/dashboard', authorize('agent', 'admin'), getAgentDashboard);
router.get('/:id/activities', authorize('agent', 'admin'), getAgentActivities);
router.get('/:id/contacts', authorize('agent', 'admin'), getAgentContacts);
router.get('/:id/export', authorize('agent', 'admin'), exportAgentData);

// Agent verification routes
router.post('/:id/verification', authorize('agent'), uploadDocuments, submitAgentVerification);
router.put('/:id/verification', authorize('agent', 'admin'), updateAgentVerification);
router.post('/:id/documents', authorize('agent'), uploadDocuments, uploadAgentDocument);

// Agent stats update (admin only - usually automated)
router.put('/:id/stats', authorize('admin'), updateAgentStats);

// Admin-only routes
router.put('/:id/featured', authorize('admin'), async (req, res) => {
  // Toggle featured agent status
  const { featured } = req.body;
  try {
    const agent = await Agent.findByIdAndUpdate(
      req.params.id,
      { featured, featuredAt: featured ? new Date() : null },
      { new: true }
    );
    res.json({ success: true, data: agent });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/:id/verify-status', authorize('admin'), async (req, res) => {
  // Update verification status (admin approval/rejection)
  const { status, reason } = req.body;
  try {
    const agent = await Agent.findByIdAndUpdate(
      req.params.id,
      { 
        verificationStatus: status,
        verificationReason: reason,
        verificationDate: status === 'verified' ? new Date() : null
      },
      { new: true }
    );
    res.json({ success: true, data: agent });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/:id/status', authorize('admin'), async (req, res) => {
  // Update agent status (active, suspended, etc.)
  const { status } = req.body;
  try {
    const agent = await Agent.findByIdAndUpdate(
      req.params.id,
      { status, statusUpdatedAt: new Date() },
      { new: true }
    );
    res.json({ success: true, data: agent });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Bulk operations (admin only)
router.post('/bulk/update', authorize('admin'), bulkUpdateAgents);
router.post('/bulk/delete', authorize('admin'), async (req, res) => {
  // Bulk delete agents
  const { agentIds } = req.body;
  try {
    await Agent.deleteMany({ _id: { $in: agentIds } });
    res.json({ success: true, message: 'Agents deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Agent categories/tags
router.get('/categories/list', async (req, res) => {
  try {
    const categories = await Agent.distinct('category');
    res.json({ success: true, data: categories });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/specializations/list', async (req, res) => {
  try {
    const specializations = await Agent.distinct('profilePage.specializations');
    const flattened = [].concat(...specializations).filter(Boolean);
    res.json({ success: true, data: [...new Set(flattened)] });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Agent performance metrics
router.get('/:id/performance', authorize('agent', 'admin'), async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    // Get performance metrics for specific period
    const performance = await calculateAgentPerformance(req.params.id, startDate, endDate);
    res.json({ success: true, data: performance });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Agent comparison
router.get('/:id/compare/:otherId', async (req, res) => {
  try {
    const agents = await Agent.find({
      _id: { $in: [req.params.id, req.params.otherId] }
    }).populate('user', 'name profileImage');
    
    res.json({ success: true, data: agents });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Agent reviews management
router.post('/:id/reviews', protect, async (req, res) => {
  // Submit a review for an agent
  const { rating, comment, categories } = req.body;
  try {
    const review = new Review({
      agent: req.params.id,
      user: req.user.id,
      rating,
      comment,
      categories,
      verifiedPurchase: false // This would be verified based on actual purchase records
    });
    
    await review.save();
    
    // Update agent rating
    await updateAgentRating(req.params.id);
    
    res.json({ success: true, data: review });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Agent report
router.post('/:id/report', protect, async (req, res) => {
  // Report an agent for misconduct
  const { reason, details } = req.body;
  try {
    const report = new Report({
      agent: req.params.id,
      reportedBy: req.user.id,
      reason,
      details,
      status: 'pending'
    });
    
    await report.save();
    res.json({ success: true, data: report });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Agent availability check
router.get('/:id/availability', async (req, res) => {
  try {
    const agent = await Agent.findById(req.params.id).select('profilePage.workingHours');
    res.json({ success: true, data: agent.profilePage.workingHours });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Agent lead statistics
router.get('/:id/leads', authorize('agent', 'admin'), async (req, res) => {
  try {
    const { timeframe = 'month' } = req.query;
    const leads = await getAgentLeads(req.params.id, timeframe);
    res.json({ success: true, data: leads });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Agent appointment slots
router.get('/:id/appointments/slots', async (req, res) => {
  try {
    const { date } = req.query;
    const slots = await getAvailableAppointmentSlots(req.params.id, date);
    res.json({ success: true, data: slots });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/:id/appointments', protect, async (req, res) => {
  // Book an appointment with agent
  const { date, time, type, notes } = req.body;
  try {
    const appointment = new Appointment({
      agent: req.params.id,
      user: req.user.id,
      date,
      time,
      type,
      notes,
      status: 'pending'
    });
    
    await appointment.save();
    
    // Send notification to agent
    await sendAppointmentNotification(req.params.id, appointment);
    
    res.json({ success: true, data: appointment });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Agent commission rates
router.get('/:id/commissions', authorize('agent', 'admin'), async (req, res) => {
  try {
    const commissions = await getAgentCommissions(req.params.id);
    res.json({ success: true, data: commissions });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Agent testimonials
router.get('/:id/testimonials', async (req, res) => {
  try {
    const testimonials = await Testimonial.find({ agent: req.params.id, approved: true })
      .populate('user', 'name profileImage')
      .sort({ createdAt: -1 });
    
    res.json({ success: true, data: testimonials });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Agent social proof
router.get('/:id/social-proof', async (req, res) => {
  try {
    const agent = await Agent.findById(req.params.id)
      .select('rating totalReviews stats propertiesSold')
      .populate('properties', 'status price');
    
    const socialProof = {
      totalReviews: agent.totalReviews,
      averageRating: agent.rating,
      propertiesSold: agent.propertiesSold || 0,
      activeListings: agent.properties?.filter(p => p.status === 'active').length || 0,
      totalValueSold: calculateTotalValueSold(agent.properties),
      responseRate: agent.stats?.responseRate || 0
    };
    
    res.json({ success: true, data: socialProof });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Agent team members (if agent has a team)
router.get('/:id/team', async (req, res) => {
  try {
    const team = await Agent.find({ agency: agent.agencyName, _id: { $ne: req.params.id } })
      .populate('user', 'name profileImage')
      .limit(5);
    
    res.json({ success: true, data: team });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Agent achievements/badges
router.get('/:id/achievements', async (req, res) => {
  try {
    const achievements = await Achievement.find({ agent: req.params.id })
      .sort({ date: -1 });
    
    res.json({ success: true, data: achievements });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Agent follow/unfollow
router.post('/:id/follow', protect, async (req, res) => {
  try {
    const follow = await Follow.findOneAndUpdate(
      { agent: req.params.id, user: req.user.id },
      { $set: { active: true, updatedAt: new Date() } },
      { upsert: true, new: true }
    );
    
    res.json({ success: true, data: follow });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/:id/follow', protect, async (req, res) => {
  try {
    await Follow.findOneAndUpdate(
      { agent: req.params.id, user: req.user.id },
      { $set: { active: false } }
    );
    
    res.json({ success: true, message: 'Unfollowed successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

// Helper functions (would be in separate files)
async function calculateAgentPerformance(agentId, startDate, endDate) {
  // Implementation for performance calculation
  return {
    views: 0,
    leads: 0,
    conversions: 0,
    revenue: 0
  };
}

async function updateAgentRating(agentId) {
  const reviews = await Review.find({ agent: agentId });
  const averageRating = reviews.reduce((acc, review) => acc + review.rating, 0) / reviews.length;
  
  await Agent.findByIdAndUpdate(agentId, {
    rating: averageRating,
    totalReviews: reviews.length
  });
}

async function getAgentLeads(agentId, timeframe) {
  // Implementation for getting agent leads
  return [];
}

async function getAvailableAppointmentSlots(agentId, date) {
  // Implementation for getting available slots
  return [];
}

async function sendAppointmentNotification(agentId, appointment) {
  // Implementation for sending notification
}

async function getAgentCommissions(agentId) {
  // Implementation for getting commissions
  return [];
}

function calculateTotalValueSold(properties) {
  // Implementation for calculating total value
  return 0;
}