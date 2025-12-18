const mongoose = require('mongoose');

const agentSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  agencyName: {
    type: String,
    required: [true, 'Please provide agency name'],
    trim: true
  },
  licenseNumber: {
    type: String,
    required: [true, 'Please provide license number'],
    unique: true
  },
  verified: {
    type: Boolean,
    default: false
  },
  documents: [{
    type: {
      type: String,
      enum: ['license', 'certificate', 'id', 'business-registration']
    },
    url: String,
    verified: Boolean,
    uploadedAt: Date
  }],
  subscription: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Subscription'
  },
  properties: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Property'
  }],
  rating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  totalReviews: {
    type: Number,
    default: 0
  },
  stats: {
    views: {
      type: Number,
      default: 0
    },
    leads: {
      type: Number,
      default: 0
    },
    conversions: {
      type: Number,
      default: 0
    },
    responseRate: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    },
    averageResponseTime: Number // in hours
  },
  profilePage: {
    bio: {
      type: String,
      maxlength: [2000, 'Bio cannot exceed 2000 characters']
    },
    specializations: [{
      type: String,
      enum: ['residential', 'commercial', 'luxury', 'rentals', 'sales', 'property-management']
    }],
    experience: {
      type: Number, // years
      default: 0
    },
    languages: [{
      type: String,
      enum: ['English', 'Swahili', 'Kinyarwanda', 'Luganda', 'French']
    }],
    contactInfo: {
      website: String,
      facebook: String,
      twitter: String,
      linkedin: String,
      instagram: String
    },
    officeAddress: {
      address: String,
      city: String,
      country: String
    },
    workingHours: {
      monday: String,
      tuesday: String,
      wednesday: String,
      thursday: String,
      friday: String,
      saturday: String,
      sunday: String
    }
  },
  isFeatured: {
    type: Boolean,
    default: false
  },
  awards: [{
    title: String,
    year: Number,
    issuer: String
  }],
  education: [{
    institution: String,
    degree: String,
    year: Number
  }],
  membership: [{
    organization: String,
    since: Number
  }]
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for reviews
agentSchema.virtual('reviews', {
  ref: 'Review',
  localField: '_id',
  foreignField: 'agent'
});

// Calculate average rating
agentSchema.methods.calculateRating = async function() {
  const Review = mongoose.model('Review');
  const stats = await Review.aggregate([
    { $match: { agent: this._id } },
    {
      $group: {
        _id: '$agent',
        averageRating: { $avg: '$rating' },
        totalReviews: { $sum: 1 }
      }
    }
  ]);

  if (stats.length > 0) {
    this.rating = stats[0].averageRating;
    this.totalReviews = stats[0].totalReviews;
    await this.save();
  }
};

module.exports = mongoose.model('Agent', agentSchema);