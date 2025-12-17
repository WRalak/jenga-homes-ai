const User = require('../models/User');
const Property = require('../models/Property');
const Agent = require('../models/Agent');
const Subscription = require('../models/Subscription');
const Review = require('../models/Review');
const { detectFraud } = require('../services/aiService');

// @desc    Get admin dashboard stats
// @route   GET /api/admin/stats
// @access  Private (Admin)
const getDashboardStats = async (req, res) => {
  try {
    const [
      totalUsers,
      totalProperties,
      totalAgents,
      totalSubscriptions,
      pendingProperties,
      pendingVerifications,
      recentTransactions,
      fraudAlerts
    ] = await Promise.all([
      User.countDocuments(),
      Property.countDocuments(),
      Agent.countDocuments(),
      Subscription.countDocuments({ status: 'active' }),
      Property.countDocuments({ status: 'pending' }),
      Agent.countDocuments({ verified: false }),
      Subscription.find({ status: 'active' })
        .sort('-createdAt')
        .limit(10)
        .populate('user', 'name email'),
      Property.find({ status: 'approved' }).limit(20)
    ]);

    // Analyze for fraud
    const fraudAnalysis = await Promise.all(
      fraudAlerts.map(async (property) => {
        const fraudScore = await detectFraud({
          title: property.title,
          description: property.description,
          price: property.price,
          location: property.location.address
        });
        return { property, fraudScore };
      })
    );

    const suspiciousProperties = fraudAnalysis.filter(item => item.fraudScore > 70);

    res.status(200).json({
      success: true,
      data: {
        counts: {
          totalUsers,
          totalProperties,
          totalAgents,
          totalSubscriptions,
          pendingProperties,
          pendingVerifications
        },
        recentTransactions,
        suspiciousProperties: suspiciousProperties.slice(0, 10),
        chartData: await getChartData()
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get pending approvals
// @route   GET /api/admin/pending-approvals
// @access  Private (Admin)
const getPendingApprovals = async (req, res) => {
  try {
    const pendingProperties = await Property.find({ status: 'pending' })
      .populate('owner', 'name email phone')
      .populate('agent', 'agencyName')
      .sort('-createdAt');

    const pendingAgents = await Agent.find({ verified: false })
      .populate('user', 'name email phone')
      .sort('-createdAt');

    const pendingReviews = await Review.find({ status: 'pending' })
      .populate('user', 'name')
      .populate('property', 'title')
      .populate('agent', 'agencyName')
      .sort('-createdAt');

    res.status(200).json({
      success: true,
      data: {
        properties: pendingProperties,
        agents: pendingAgents,
        reviews: pendingReviews
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Approve/reject property
// @route   PUT /api/admin/properties/:id/approve
// @access  Private (Admin)
const approveProperty = async (req, res) => {
  try {
    const { status, rejectionReason } = req.body;
    
    const property = await Property.findById(req.params.id);
    
    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property not found'
      });
    }

    property.status = status;
    
    if (status === 'rejected' && rejectionReason) {
      property.rejectionReason = rejectionReason;
    }

    await property.save();

    // Send notification to owner
    await sendPropertyStatusUpdate(property.owner, property._id, status, rejectionReason);

    res.status(200).json({
      success: true,
      message: `Property ${status} successfully`
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Verify/reject agent
// @route   PUT /api/admin/agents/:id/verify
// @access  Private (Admin)
const verifyAgent = async (req, res) => {
  try {
    const { verified, rejectionReason } = req.body;
    
    const agent = await Agent.findById(req.params.id);
    
    if (!agent) {
      return res.status(404).json({
        success: false,
        message: 'Agent not found'
      });
    }

    agent.verified = verified;
    
    if (!verified && rejectionReason) {
      agent.rejectionReason = rejectionReason;
    }

    await agent.save();

    // Update user role if verified
    if (verified) {
      await User.findByIdAndUpdate(agent.user, { verified: true });
    }

    res.status(200).json({
      success: true,
      message: `Agent ${verified ? 'verified' : 'rejected'} successfully`
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get all users with filters
// @route   GET /api/admin/users
// @access  Private (Admin)
const getUsers = async (req, res) => {
  try {
    const { page = 1, limit = 20, role, country, verified, search } = req.query;
    const skip = (page - 1) * limit;

    const filter = {};
    
    if (role) filter.role = role;
    if (country) filter.country = country;
    if (verified !== undefined) filter.verified = verified === 'true';
    
    if (search) {
      filter.$or = [
        { name: new RegExp(search, 'i') },
        { email: new RegExp(search, 'i') },
        { phone: new RegExp(search, 'i') }
      ];
    }

    const users = await User.find(filter)
      .select('-password')
      .skip(skip)
      .limit(parseInt(limit))
      .sort('-createdAt');

    const total = await User.countDocuments(filter);

    res.status(200).json({
      success: true,
      count: users.length,
      total,
      pages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      data: users
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update user status
// @route   PUT /api/admin/users/:id/status
// @access  Private (Admin)
const updateUserStatus = async (req, res) => {
  try {
    const { isActive, suspensionReason } = req.body;
    
    const user = await User.findById(req.params.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    user.isActive = isActive;
    
    if (!isActive && suspensionReason) {
      user.suspensionReason = suspensionReason;
      user.suspendedAt = new Date();
      
      // Suspend all user's properties
      await Property.updateMany(
        { owner: user._id },
        { status: 'suspended' }
      );
    } else if (isActive) {
      user.suspensionReason = undefined;
      user.suspendedAt = undefined;
    }

    await user.save();

    res.status(200).json({
      success: true,
      message: `User ${isActive ? 'activated' : 'suspended'} successfully`
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get fraud alerts
// @route   GET /api/admin/fraud-alerts
// @access  Private (Admin)
const getFraudAlerts = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (page - 1) * limit;

    // Get recent properties for fraud analysis
    const properties = await Property.find({ status: 'approved' })
      .skip(skip)
      .limit(parseInt(limit))
      .populate('owner', 'name email')
      .populate('agent', 'agencyName')
      .sort('-createdAt');

    // Analyze each property for fraud
    const fraudAnalysis = await Promise.all(
      properties.map(async (property) => {
        const fraudScore = await detectFraud({
          title: property.title,
          description: property.description,
          price: property.price,
          location: property.location.address
        });
        
        return {
          property,
          fraudScore,
          isSuspicious: fraudScore > 70,
          redFlags: fraudScore > 50 ? [
            'Price discrepancy detected',
            'Unusual description patterns',
            'Verify owner credentials'
          ] : []
        };
      })
    );

    const suspiciousProperties = fraudAnalysis.filter(item => item.isSuspicious);
    const total = await Property.countDocuments({ status: 'approved' });

    res.status(200).json({
      success: true,
      count: suspiciousProperties.length,
      total,
      pages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      data: suspiciousProperties
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Helper function to get chart data
const getChartData = async () => {
  const last30Days = new Date();
  last30Days.setDate(last30Days.getDate() - 30);

  const dailyData = await Property.aggregate([
    {
      $match: {
        createdAt: { $gte: last30Days }
      }
    },
    {
      $group: {
        _id: {
          year: { $year: '$createdAt' },
          month: { $month: '$createdAt' },
          day: { $dayOfMonth: '$createdAt' }
        },
        count: { $sum: 1 }
      }
    },
    {
      $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 }
    }
  ]);

  const propertyTypes = await Property.aggregate([
    {
      $group: {
        _id: '$type',
        count: { $sum: 1 }
      }
    }
  ]);

  const userRegistrations = await User.aggregate([
    {
      $match: {
        createdAt: { $gte: last30Days }
      }
    },
    {
      $group: {
        _id: {
          $dateToString: { format: '%Y-%m-%d', date: '$createdAt' }
        },
        count: { $sum: 1 }
      }
    },
    {
      $sort: { _id: 1 }
    }
  ]);

  return {
    dailyData,
    propertyTypes,
    userRegistrations
  };
};

// Helper function to send property status update
const sendPropertyStatusUpdate = async (userId, propertyId, status, reason) => {
  // Implementation depends on your notification system
  console.log(`Property ${propertyId} ${status} for user ${userId}`);
  if (reason) console.log(`Reason: ${reason}`);
};

module.exports = {
  getDashboardStats,
  getPendingApprovals,
  approveProperty,
  verifyAgent,
  getUsers,
  updateUserStatus,
  getFraudAlerts
};