const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  property: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Property'
  },
  agent: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Agent'
  },
  rating: {
    type: Number,
    required: true,
    min: 1,
    max: 5
  },
  comment: {
    type: String,
    required: [true, 'Please provide a comment'],
    maxlength: [1000, 'Comment cannot exceed 1000 characters']
  },
  response: {
    comment: String,
    respondedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    respondedAt: Date
  },
  verifiedPurchase: {
    type: Boolean,
    default: false
  },
  helpful: {
    type: Number,
    default: 0
  },
  notHelpful: {
    type: Number,
    default: 0
  },
  reported: {
    type: Boolean,
    default: false
  },
  reportReason: String,
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  categories: [{
    type: String,
    enum: ['accuracy', 'communication', 'cleanliness', 'location', 'value']
  }],
  images: [{
    url: String,
    caption: String
  }],
  language: {
    type: String,
    enum: ['en', 'sw'],
    default: 'en'
  }
}, {
  timestamps: true
});

// Ensure either property or agent is provided
reviewSchema.pre('validate', function(next) {
  if (!this.property && !this.agent) {
    return next(new Error('Either property or agent must be provided'));
  }
  if (this.property && this.agent) {
    return next(new Error('Cannot review both property and agent simultaneously'));
  }
  next();
});

// Index for efficient querying
reviewSchema.index({ property: 1, createdAt: -1 });
reviewSchema.index({ agent: 1, createdAt: -1 });
reviewSchema.index({ user: 1 });
reviewSchema.index({ status: 1 });

module.exports = mongoose.model('Review', reviewSchema);