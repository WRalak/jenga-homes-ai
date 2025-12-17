const Property = require('../models/Property');
const User = require('../models/User');
const Agent = require('../models/Agent');
const { uploadImages, uploadToCloudinary } = require('../middleware/uploadMiddleware');
const { optimizePropertyDescription } = require('../services/aiService');

// @desc    Get all properties
// @route   GET /api/properties
// @access  Public
const getProperties = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    
    // Build filter
    const filter = { status: 'approved' };
    
    // Location filter
    if (req.query.location) {
      filter['location.city'] = new RegExp(req.query.location, 'i');
    }
    
    // Type filter
    if (req.query.type) {
      filter.type = req.query.type;
    }
    
    // Category filter
    if (req.query.category) {
      filter.category = req.query.category;
    }
    
    // Price range filter
    if (req.query.minPrice || req.query.maxPrice) {
      filter.price = {};
      if (req.query.minPrice) filter.price.$gte = parseInt(req.query.minPrice);
      if (req.query.maxPrice) filter.price.$lte = parseInt(req.query.maxPrice);
    }
    
    // Bedrooms filter
    if (req.query.bedrooms) {
      filter['specifications.bedrooms'] = parseInt(req.query.bedrooms);
    }
    
    // Featured filter
    if (req.query.featured === 'true') {
      filter.featured = true;
    }
    
    // Search filter
    if (req.query.search) {
      filter.$or = [
        { title: new RegExp(req.query.search, 'i') },
        { description: new RegExp(req.query.search, 'i') },
        { 'location.city': new RegExp(req.query.search, 'i') },
        { 'location.neighborhood': new RegExp(req.query.search, 'i') }
      ];
    }
    
    // Sort options
    let sort = {};
    if (req.query.sort) {
      switch (req.query.sort) {
        case 'price_asc':
          sort.price = 1;
          break;
        case 'price_desc':
          sort.price = -1;
          break;
        case 'newest':
          sort.createdAt = -1;
          break;
        case 'featured':
          sort.featured = -1;
          break;
        default:
          sort.createdAt = -1;
      }
    } else {
      sort.createdAt = -1;
    }
    
    // Geospatial query
    if (req.query.lat && req.query.lng && req.query.radius) {
      const radius = parseInt(req.query.radius) || 10; // Default 10km
      filter['location.coordinates'] = {
        $geoWithin: {
          $centerSphere: [
            [parseFloat(req.query.lng), parseFloat(req.query.lat)],
            radius / 6378.1 // Convert km to radians
          ]
        }
      };
    }
    
    const properties = await Property.find(filter)
      .populate('owner', 'name email phone')
      .populate('agent', 'user agencyName rating')
      .sort(sort)
      .skip(skip)
      .limit(limit);
    
    const total = await Property.countDocuments(filter);
    
    // Increment views for each property
    properties.forEach(async (property) => {
      property.views += 1;
      await property.save();
    });
    
    res.status(200).json({
      success: true,
      count: properties.length,
      total,
      pages: Math.ceil(total / limit),
      currentPage: page,
      data: properties
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get single property
// @route   GET /api/properties/:id
// @access  Public
const getProperty = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id)
      .populate('owner', 'name email phone verified')
      .populate('agent', 'user agencyName rating profilePage')
      .populate({
        path: 'reviews',
        populate: {
          path: 'user',
          select: 'name profileImage'
        }
      });
    
    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property not found'
      });
    }
    
    // Increment views
    property.views += 1;
    await property.save();
    
    res.status(200).json({
      success: true,
      data: property
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Create property
// @route   POST /api/properties
// @access  Private
const createProperty = async (req, res) => {
  try {
    // Check if user is agent or landlord
    if (!['agent', 'landlord'].includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Only agents or landlords can create properties'
      });
    }
    
    // Process images if uploaded
    let images = [];
    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        const result = await uploadToCloudinary(file.buffer, 'properties');
        images.push({
          url: result.secure_url,
          publicId: result.public_id,
          isPrimary: images.length === 0 // First image is primary
        });
      }
    }
    
    // AI optimization if requested
    let description = req.body.description;
    let title = req.body.title;
    let keywords = [];
    
    if (req.body.aiOptimize === 'true') {
      const optimized = await optimizePropertyDescription(
        title,
        description,
        req.body.type,
        req.body.category
      );
      
      title = optimized.title;
      description = optimized.description;
      keywords = optimized.keywords;
    }
    
    // Create property
    const property = await Property.create({
      ...req.body,
      title,
      description,
      keywords,
      owner: req.user.id,
      agent: req.user.role === 'agent' ? req.user.id : req.body.agent,
      images,
      aiOptimized: req.body.aiOptimize === 'true',
      status: req.user.verified ? 'approved' : 'pending'
    });
    
    // If agent created, add to agent's properties
    if (req.user.role === 'agent') {
      await Agent.findOneAndUpdate(
        { user: req.user.id },
        { $push: { properties: property._id } }
      );
    }
    
    res.status(201).json({
      success: true,
      data: property
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update property
// @route   PUT /api/properties/:id
// @access  Private
const updateProperty = async (req, res) => {
  try {
    let property = await Property.findById(req.params.id);
    
    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property not found'
      });
    }
    
    // Check ownership
    if (property.owner.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this property'
      });
    }
    
    // Handle image updates
    if (req.files && req.files.length > 0) {
      // Delete old images from Cloudinary if needed
      // (Implementation depends on your Cloudinary setup)
      
      const newImages = [];
      for (const file of req.files) {
        const result = await uploadToCloudinary(file.buffer, 'properties');
        newImages.push({
          url: result.secure_url,
          publicId: result.public_id,
          isPrimary: newImages.length === 0
        });
      }
      
      req.body.images = [...property.images, ...newImages];
    }
    
    // Update property
    property = await Property.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    
    res.status(200).json({
      success: true,
      data: property
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Delete property
// @route   DELETE /api/properties/:id
// @access  Private
const deleteProperty = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);
    
    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property not found'
      });
    }
    
    // Check ownership
    if (property.owner.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this property'
      });
    }
    
    // Remove from agent's properties if applicable
    if (property.agent) {
      await Agent.findByIdAndUpdate(property.agent, {
        $pull: { properties: property._id }
      });
    }
    
    // Delete images from Cloudinary
    // (Implementation depends on your Cloudinary setup)
    
    await property.deleteOne();
    
    res.status(200).json({
      success: true,
      message: 'Property deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get user properties
// @route   GET /api/properties/my-properties
// @access  Private
const getMyProperties = async (req, res) => {
  try {
    const properties = await Property.find({ owner: req.user.id })
      .populate('agent', 'agencyName')
      .sort('-createdAt');
    
    res.status(200).json({
      success: true,
      count: properties.length,
      data: properties
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get similar properties
// @route   GET /api/properties/:id/similar
// @access  Public
const getSimilarProperties = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);
    
    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property not found'
      });
    }
    
    const similarProperties = await Property.find({
      _id: { $ne: property._id },
      type: property.type,
      category: property.category,
      'location.city': property.location.city,
      status: 'approved'
    })
    .limit(6)
    .populate('owner', 'name')
    .populate('agent', 'agencyName');
    
    res.status(200).json({
      success: true,
      count: similarProperties.length,
      data: similarProperties
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get property statistics
// @route   GET /api/properties/stats
// @access  Private
const getPropertyStats = async (req, res) => {
  try {
    const stats = await Property.aggregate([
      {
        $match: { owner: req.user._id }
      },
      {
        $group: {
          _id: null,
          totalProperties: { $sum: 1 },
          totalViews: { $sum: '$views' },
          totalContacts: { $sum: '$contacts' },
          averagePrice: { $avg: '$price' },
          approvedProperties: {
            $sum: { $cond: [{ $eq: ['$status', 'approved'] }, 1, 0] }
          },
          pendingProperties: {
            $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] }
          }
        }
      }
    ]);
    
    res.status(200).json({
      success: true,
      data: stats[0] || {}
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Toggle featured status
// @route   PUT /api/properties/:id/featured
// @access  Private (Admin/Agent with subscription)
const toggleFeatured = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);
    
    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property not found'
      });
    }
    
    // Check if user has permission to feature
    if (req.user.role !== 'admin') {
      // Check if agent has active subscription with featured listing feature
      const agent = await Agent.findOne({ user: req.user.id })
        .populate('subscription');
      
      if (!agent || !agent.subscription || agent.subscription.status !== 'active') {
        return res.status(403).json({
          success: false,
          message: 'Active subscription required to feature properties'
        });
      }
      
      // Check if subscription allows featured listings
      const featuredFeature = agent.subscription.features.find(
        f => f.name === 'featured_listings' && f.enabled
      );
      
      if (!featuredFeature) {
        return res.status(403).json({
          success: false,
          message: 'Your subscription does not include featured listings'
        });
      }
    }
    
    property.featured = !property.featured;
    await property.save();
    
    res.status(200).json({
      success: true,
      data: property
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  getProperties,
  getProperty,
  createProperty,
  updateProperty,
  deleteProperty,
  getMyProperties,
  getSimilarProperties,
  getPropertyStats,
  toggleFeatured
};