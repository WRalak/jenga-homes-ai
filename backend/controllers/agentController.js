const Agent = require('../models/Agent');
const Property = require('../models/Property');
const Review = require('../models/Review');
const User = require('../models/User');

// @desc    Get all agents
// @route   GET /api/agents
// @access  Public
exports.getAgents = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      sort = '-createdAt',
      search,
      location,
      minRating,
      minExperience,
      category,
      specializations,
      languages,
      verified,
      featured
    } = req.query;

    const query = {};

    // Search by name, agency, or bio
    if (search) {
      query.$or = [
        { 'user.name': { $regex: search, $options: 'i' } },
        { agencyName: { $regex: search, $options: 'i' } },
        { 'profilePage.bio': { $regex: search, $options: 'i' } }
      ];
    }

    // Filter by location
    if (location) {
      query.$or = [
        { 'user.country': { $regex: location, $options: 'i' } },
        { 'user.city': { $regex: location, $options: 'i' } },
        { 'profilePage.officeAddress.city': { $regex: location, $options: 'i' } }
      ];
    }

    // Filter by minimum rating
    if (minRating) {
      query.rating = { $gte: parseFloat(minRating) };
    }

    // Filter by minimum experience
    if (minExperience) {
      query['profilePage.experience'] = { $gte: parseInt(minExperience) };
    }

    // Filter by category
    if (category) {
      query.category = category;
    }

    // Filter by specializations
    if (specializations) {
      query['profilePage.specializations'] = { $in: specializations.split(',') };
    }

    // Filter by languages
    if (languages) {
      query['profilePage.languages'] = { $in: languages.split(',') };
    }

    // Filter by verification status
    if (verified) {
      query.verified = verified === 'true';
    }

    // Filter by featured status
    if (featured) {
      query.featured = featured === 'true';
    }

    // Execute query with pagination
    const agents = await Agent.find(query)
      .populate('user', 'name profileImage email phone country city')
      .populate('properties', 'title price images status')
      .sort(sort)
      .limit(limit * 1)
      .skip((page - 1) * limit);

    // Get total count for pagination
    const total = await Agent.countDocuments(query);

    res.json({
      success: true,
      count: agents.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      data: agents
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// @desc    Get single agent
// @route   GET /api/agents/:id
// @access  Public
exports.getAgent = async (req, res) => {
  try {
    const agent = await Agent.findById(req.params.id)
      .populate('user', 'name profileImage email phone country city createdAt')
      .populate('properties', 'title price images status location propertyType')
      .populate('reviews');

    if (!agent) {
      return res.status(404).json({ error: 'Agent not found' });
    }

    // Increment view count
    agent.stats.totalViews = (agent.stats.totalViews || 0) + 1;
    await agent.save();

    res.json({ success: true, data: agent });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// @desc    Get agent properties
// @route   GET /api/agents/:id/properties
// @access  Public
exports.getAgentProperties = async (req, res) => {
  try {
    const { limit = 10, page = 1, status, propertyType } = req.query;

    const query = { agent: req.params.id };

    if (status) {
      query.status = status;
    }

    if (propertyType) {
      query.propertyType = propertyType;
    }

    const properties = await Property.find(query)
      .sort('-createdAt')
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Property.countDocuments(query);

    res.json({
      success: true,
      count: properties.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      data: properties
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// @desc    Get agent reviews
// @route   GET /api/agents/:id/reviews
// @access  Public
exports.getAgentReviews = async (req, res) => {
  try {
    const { limit = 10, page = 1, rating } = req.query;

    const query = { agent: req.params.id, approved: true };

    if (rating) {
      query.rating = parseInt(rating);
    }

    const reviews = await Review.find(query)
      .populate('user', 'name profileImage')
      .sort('-createdAt')
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Review.countDocuments(query);

    // Get rating distribution
    const ratingDistribution = await Review.aggregate([
      { $match: { agent: req.params.id, approved: true } },
      { $group: { _id: '$rating', count: { $sum: 1 } } },
      { $sort: { _id: -1 } }
    ]);

    const stats = {
      ratingDistribution: ratingDistribution.reduce((acc, curr) => {
        acc[curr._id] = curr.count;
        return acc;
      }, {}),
      averageResponseTime: await calculateAverageResponseTime(req.params.id),
      helpfulReviews: await Review.countDocuments({ 
        agent: req.params.id, 
        helpful: { $gt: 0 } 
      })
    };

    res.json({
      success: true,
      count: reviews.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      data: reviews,
      stats
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// @desc    Get agent dashboard
// @route   GET /api/agents/:id/dashboard
// @access  Private (Agent/Admin)
exports.getAgentDashboard = async (req, res) => {
  try {
    const agentId = req.params.id;
    const { range = 'month' } = req.query;

    // Verify agent ownership or admin access
    if (req.user.role !== 'admin' && req.user.agent.toString() !== agentId) {
      return res.status(403).json({ error: 'Not authorized to access this dashboard' });
    }

    const dashboardData = {
      stats: await getAgentStats(agentId, range),
      activities: await getRecentActivities(agentId),
      upcomingAppointments: await getUpcomingAppointments(agentId),
      goals: await getAgentGoals(agentId),
      unreadNotifications: await getUnreadNotifications(agentId),
      performance: await getPerformanceMetrics(agentId, range)
    };

    res.json({ success: true, data: dashboardData });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// @desc    Get agent verification
// @route   GET /api/agents/:id/verification
// @access  Public
exports.getAgentVerification = async (req, res) => {
  try {
    const agent = await Agent.findById(req.params.id).select('verification documents verified');

    if (!agent) {
      return res.status(404).json({ error: 'Agent not found' });
    }

    res.json({ 
      success: true, 
      data: {
        status: agent.verification?.status || 'pending',
        documents: agent.documents || [],
        verified: agent.verified,
        submittedAt: agent.verification?.submittedAt,
        reviewedAt: agent.verification?.reviewedAt,
        score: calculateVerificationScore(agent)
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// @desc    Submit agent verification
// @route   POST /api/agents/:id/verification
// @access  Private (Agent)
exports.submitAgentVerification = async (req, res) => {
  try {
    const agentId = req.params.id;
    
    // Verify agent ownership
    if (req.user.agent.toString() !== agentId) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    const agent = await Agent.findById(agentId);

    // Update verification status
    agent.verification = {
      status: 'pending',
      submittedAt: new Date(),
      documentsCount: req.files?.length || 0
    };

    // Save uploaded documents
    if (req.files && req.files.length > 0) {
      agent.documents = req.files.map(file => ({
        filename: file.filename,
        originalName: file.originalname,
        path: file.path,
        type: req.body.type || 'general',
        uploadedAt: new Date(),
        status: 'pending'
      }));
    }

    await agent.save();

    res.json({ 
      success: true, 
      message: 'Verification submitted successfully',
      data: agent.verification 
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// @desc    Upload agent document
// @route   POST /api/agents/:id/documents
// @access  Private (Agent)
exports.uploadAgentDocument = async (req, res) => {
  try {
    const agentId = req.params.id;
    
    // Verify agent ownership
    if (req.user.agent.toString() !== agentId) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const agent = await Agent.findById(agentId);
    
    const document = {
      filename: req.file.filename,
      originalName: req.file.originalname,
      path: req.file.path,
      type: req.body.type || 'general',
      uploadedAt: new Date(),
      status: 'pending'
    };

    agent.documents.push(document);
    await agent.save();

    res.json({ 
      success: true, 
      message: 'Document uploaded successfully',
      data: document 
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// @desc    Update agent verification (admin)
// @route   PUT /api/agents/:id/verification
// @access  Private (Admin)
exports.updateAgentVerification = async (req, res) => {
  try {
    const { status, reason, documentId } = req.body;

    const agent = await Agent.findById(req.params.id);

    if (!agent) {
      return res.status(404).json({ error: 'Agent not found' });
    }

    // Update specific document if documentId provided
    if (documentId) {
      const document = agent.documents.id(documentId);
      if (document) {
        document.status = status;
        document.reviewedAt = new Date();
        document.reviewedBy = req.user.id;
        if (reason) document.reason = reason;
      }
    } else {
      // Update overall verification
      agent.verification = {
        status,
        reason,
        submittedAt: agent.verification?.submittedAt || new Date(),
        reviewedAt: new Date(),
        reviewedBy: req.user.id
      };

      if (status === 'verified') {
        agent.verified = true;
      }
    }

    await agent.save();

    res.json({ 
      success: true, 
      message: `Verification ${status}`,
      data: agent 
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// @desc    Get agent activities
// @route   GET /api/agents/:id/activities
// @access  Private (Agent/Admin)
exports.getAgentActivities = async (req, res) => {
  try {
    const { limit = 10, page = 1 } = req.query;

    const query = { agent: req.params.id };

    // In a real app, you'd have an Activity model
    const activities = await getMockActivities(req.params.id);

    res.json({
      success: true,
      count: activities.length,
      data: activities.slice((page - 1) * limit, page * limit),
      total: activities.length,
      totalPages: Math.ceil(activities.length / limit),
      currentPage: page
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// @desc    Send message to agent
// @route   POST /api/agents/:id/contact
// @access  Public
exports.sendAgentMessage = async (req, res) => {
  try {
    const { firstName, lastName, email, phone, subject, message } = req.body;

    const agent = await Agent.findById(req.params.id).populate('user', 'email');

    if (!agent) {
      return res.status(404).json({ error: 'Agent not found' });
    }

    // Save message to database
    const contactMessage = new ContactMessage({
      agent: req.params.id,
      firstName,
      lastName,
      email,
      phone,
      subject,
      message,
      ipAddress: req.ip,
      userAgent: req.get('user-agent')
    });

    await contactMessage.save();

    // Increment agent leads count
    agent.stats.leads = (agent.stats.leads || 0) + 1;
    await agent.save();

    // Send email notification (implement email service)
    await sendEmailNotification(agent.user.email, {
      subject: `New Contact Message: ${subject}`,
      body: `
        New message from ${firstName} ${lastName}
        Email: ${email}
        Phone: ${phone}
        Message: ${message}
      `
    });

    res.json({ 
      success: true, 
      message: 'Message sent successfully' 
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// @desc    Toggle agent favorite
// @route   POST /api/agents/:id/favorite
// @access  Private
exports.toggleAgentFavorite = async (req, res) => {
  try {
    const userId = req.user.id;
    const agentId = req.params.id;

    const favorite = await Favorite.findOne({ user: userId, agent: agentId });

    if (favorite) {
      await favorite.deleteOne();
      res.json({ success: true, message: 'Removed from favorites', favorited: false });
    } else {
      await Favorite.create({ user: userId, agent: agentId });
      res.json({ success: true, message: 'Added to favorites', favorited: true });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// @desc    Update agent stats
// @route   PUT /api/agents/:id/stats
// @access  Private (Admin)
exports.updateAgentStats = async (req, res) => {
  try {
    const { stats } = req.body;

    const agent = await Agent.findByIdAndUpdate(
      req.params.id,
      { $set: { stats } },
      { new: true }
    );

    res.json({ success: true, data: agent });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// @desc    Get agent contacts
// @route   GET /api/agents/:id/contacts
// @access  Private (Agent/Admin)
exports.getAgentContacts = async (req, res) => {
  try {
    const { limit = 20, page = 1, status } = req.query;

    const query = { agent: req.params.id };

    if (status) {
      query.status = status;
    }

    const contacts = await ContactMessage.find(query)
      .sort('-createdAt')
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await ContactMessage.countDocuments(query);

    res.json({
      success: true,
      count: contacts.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      data: contacts
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// @desc    Get agent analytics
// @route   GET /api/agents/:id/analytics
// @access  Public
exports.getAgentAnalytics = async (req, res) => {
  try {
    const { timeframe = 'month' } = req.query;

    const analytics = {
      profileViews: await getProfileViews(req.params.id, timeframe),
      propertyViews: await getPropertyViews(req.params.id, timeframe),
      leadsGenerated: await getLeadsGenerated(req.params.id, timeframe),
      responseRate: await getResponseRate(req.params.id, timeframe),
      conversionRate: await getConversionRate(req.params.id, timeframe),
      topProperties: await getTopProperties(req.params.id)
    };

    res.json({ success: true, data: analytics });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// @desc    Search agents
// @route   GET /api/agents/search
// @access  Public
exports.searchAgents = async (req, res) => {
  try {
    const { q, location, page = 1, limit = 10 } = req.query;

    const query = {};

    if (q) {
      query.$or = [
        { 'user.name': { $regex: q, $options: 'i' } },
        { agencyName: { $regex: q, $options: 'i' } },
        { 'profilePage.bio': { $regex: q, $options: 'i' } }
      ];
    }

    if (location) {
      query.$or = [
        { 'user.city': { $regex: location, $options: 'i' } },
        { 'user.country': { $regex: location, $options: 'i' } }
      ];
    }

    const agents = await Agent.find(query)
      .populate('user', 'name profileImage')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort('-rating');

    res.json({ success: true, data: agents });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// @desc    Get featured agents
// @route   GET /api/agents/featured
// @access  Public
exports.getFeaturedAgents = async (req, res) => {
  try {
    const agents = await Agent.find({ featured: true, verified: true })
      .populate('user', 'name profileImage')
      .populate('properties', 'title price images')
      .limit(6)
      .sort('-rating');

    res.json({ success: true, data: agents });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// @desc    Get agent recommendations
// @route   GET /api/agents/recommendations
// @access  Public
exports.getAgentRecommendations = async (req, res) => {
  try {
    const { location, category } = req.query;

    const query = { verified: true };

    if (location) {
      query['user.location'] = { $regex: location, $options: 'i' };
    }

    if (category) {
      query.category = category;
    }

    const agents = await Agent.find(query)
      .populate('user', 'name profileImage')
      .limit(4)
      .sort('-rating -stats.totalProperties');

    res.json({ success: true, data: agents });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// @desc    Export agent data
// @route   GET /api/agents/:id/export
// @access  Private (Agent/Admin)
exports.exportAgentData = async (req, res) => {
  try {
    const agentId = req.params.id;
    
    // Verify agent ownership or admin access
    if (req.user.role !== 'admin' && req.user.agent.toString() !== agentId) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    const agent = await Agent.findById(agentId)
      .populate('user')
      .populate('properties')
      .populate('reviews');

    const data = {
      agentInfo: {
        name: agent.user.name,
        email: agent.user.email,
        phone: agent.user.phone,
        agency: agent.agencyName,
        rating: agent.rating,
        experience: agent.profilePage.experience,
        specializations: agent.profilePage.specializations,
        languages: agent.profilePage.languages
      },
      stats: agent.stats,
      properties: agent.properties.map(p => ({
        title: p.title,
        price: p.price,
        status: p.status,
        views: p.views || 0,
        createdAt: p.createdAt
      })),
      reviews: agent.reviews.map(r => ({
        rating: r.rating,
        comment: r.comment,
        reviewer: r.user?.name,
        date: r.createdAt
      })),
      contacts: await ContactMessage.find({ agent: agentId })
        .select('firstName lastName email phone subject message createdAt')
        .lean()
    };

    // Set headers for CSV/Excel download
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename=agent-${agentId}-${Date.now()}.json`);

    res.send(JSON.stringify(data, null, 2));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// @desc    Bulk update agents
// @route   POST /api/agents/bulk/update
// @access  Private (Admin)
exports.bulkUpdateAgents = async (req, res) => {
  try {
    const { agentIds, updates } = req.body;

    const result = await Agent.updateMany(
      { _id: { $in: agentIds } },
      { $set: updates }
    );

    res.json({ 
      success: true, 
      message: `${result.modifiedCount} agents updated` 
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// @desc    Create agent
// @route   POST /api/agents
// @access  Private (Agent)
exports.createAgent = async (req, res) => {
  try {
    const agent = await Agent.create({
      user: req.user.id,
      ...req.body
    });

    // Update user role to agent
    await User.findByIdAndUpdate(req.user.id, { role: 'agent' });

    res.status(201).json({ success: true, data: agent });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// @desc    Update agent
// @route   PUT /api/agents/:id
// @access  Private (Agent/Admin)
exports.updateAgent = async (req, res) => {
  try {
    let agent = await Agent.findById(req.params.id);

    if (!agent) {
      return res.status(404).json({ error: 'Agent not found' });
    }

    // Check authorization
    if (req.user.role !== 'admin' && agent.user.toString() !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized to update this agent' });
    }

    agent = await Agent.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.json({ success: true, data: agent });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// @desc    Delete agent
// @route   DELETE /api/agents/:id
// @access  Private (Agent/Admin)
exports.deleteAgent = async (req, res) => {
  try {
    const agent = await Agent.findById(req.params.id);

    if (!agent) {
      return res.status(404).json({ error: 'Agent not found' });
    }

    // Check authorization
    if (req.user.role !== 'admin' && agent.user.toString() !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized to delete this agent' });
    }

    await agent.deleteOne();

    res.json({ success: true, message: 'Agent deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Helper functions
async function getAgentStats(agentId, range) {
  const dateFilter = getDateFilter(range);
  
  const stats = {
    totalProperties: await Property.countDocuments({ agent: agentId }),
    activeProperties: await Property.countDocuments({ 
      agent: agentId, 
      status: 'active' 
    }),
    propertiesSold: await Property.countDocuments({ 
      agent: agentId, 
      status: 'sold' 
    }),
    totalViews: await getTotalViews(agentId, dateFilter),
    newLeads: await ContactMessage.countDocuments({ 
      agent: agentId, 
      createdAt: dateFilter 
    }),
    estimatedRevenue: await calculateEstimatedRevenue(agentId, dateFilter),
    responseRate: await calculateResponseRate(agentId, dateFilter),
    conversions: await calculateConversions(agentId, dateFilter)
  };

  return stats;
}

async function getRecentActivities(agentId) {
  // This would query an Activity model in a real app
  return [
    {
      type: 'property_view',
      message: 'New property listing created',
      timestamp: new Date(Date.now() - 3600000)
    },
    {
      type: 'lead',
      message: 'Received new lead inquiry',
      timestamp: new Date(Date.now() - 7200000)
    },
    {
      type: 'review',
      message: 'New review received',
      timestamp: new Date(Date.now() - 86400000)
    }
  ];
}

async function getUpcomingAppointments(agentId) {
  // This would query an Appointment model
  return [];
}

async function getAgentGoals(agentId) {
  // This would query a Goal model
  return [
    {
      title: 'List New Properties',
      current: 3,
      target: 5,
      daysLeft: 15
    },
    {
      title: 'Generate Leads',
      current: 8,
      target: 20,
      daysLeft: 15
    },
    {
      title: 'Close Deals',
      current: 2,
      target: 5,
      daysLeft: 15
    }
  ];
}

async function getUnreadNotifications(agentId) {
  // This would query a Notification model
  return 3;
}

function calculateVerificationScore(agent) {
  if (!agent.documents || agent.documents.length === 0) return 0;
  
  const verifiedDocuments = agent.documents.filter(d => d.status === 'verified').length;
  return Math.round((verifiedDocuments / agent.documents.length) * 100);
}

async function calculateAverageResponseTime(agentId) {
  // Calculate average response time from messages
  return '2.5 hours';
}

function getDateFilter(range) {
  const now = new Date();
  const filter = {};

  switch (range) {
    case 'week':
      filter.$gte = new Date(now.setDate(now.getDate() - 7));
      break;
    case 'month':
      filter.$gte = new Date(now.setMonth(now.getMonth() - 1));
      break;
    case 'quarter':
      filter.$gte = new Date(now.setMonth(now.getMonth() - 3));
      break;
    case 'year':
      filter.$gte = new Date(now.setFullYear(now.getFullYear() - 1));
      break;
    default:
      filter.$gte = new Date(now.setMonth(now.getMonth() - 1));
  }

  return filter;
}

async function getPerformanceMetrics(agentId, range) {
  // Implementation for performance metrics
  return {};
}

async function getMockActivities(agentId) {
  // Mock activities for demo
  return [
    {
      _id: '1',
      type: 'property_view',
      message: 'Property "Luxury Villa" received 50 views',
      timestamp: new Date(Date.now() - 3600000)
    },
    {
      _id: '2',
      type: 'lead',
      message: 'New lead from John Smith',
      timestamp: new Date(Date.now() - 7200000)
    },
    {
      _id: '3',
      type: 'message',
      message: 'Responded to inquiry about apartment',
      timestamp: new Date(Date.now() - 86400000)
    }
  ];
}

async function sendEmailNotification(to, emailData) {
  // Implement email sending logic
  console.log('Email sent to:', to, 'Subject:', emailData.subject);
}

async function getProfileViews(agentId, timeframe) {
  // Implementation for profile views
  return 0;
}

async function getPropertyViews(agentId, timeframe) {
  // Implementation for property views
  return 0;
}

async function getLeadsGenerated(agentId, timeframe) {
  // Implementation for leads
  return 0;
}

async function getResponseRate(agentId, timeframe) {
  // Implementation for response rate
  return 0;
}

async function getConversionRate(agentId, timeframe) {
  // Implementation for conversion rate
  return 0;
}

async function getTopProperties(agentId) {
  // Implementation for top properties
  return [];
}

async function getTotalViews(agentId, dateFilter) {
  // Implementation for total views
  return 0;
}

async function calculateEstimatedRevenue(agentId, dateFilter) {
  // Implementation for revenue calculation
  return 0;
}

async function calculateResponseRate(agentId, dateFilter) {
  // Implementation for response rate calculation
  return 0;
}

async function calculateConversions(agentId, dateFilter) {
  // Implementation for conversion calculation
  return 0;
}