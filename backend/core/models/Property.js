const mongoose = require('mongoose');

const propertySchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please provide a title'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  description: {
    type: String,
    required: [true, 'Please provide a description'],
    minlength: [50, 'Description should be at least 50 characters'],
    maxlength: [5000, 'Description cannot exceed 5000 characters']
  },
  type: {
    type: String,
    enum: ['residential', 'commercial', 'land', 'warehouse', 'garden', 'apartment', 'house', 'office'],
    required: true
  },
  category: {
    type: String,
    enum: ['rent', 'sale', 'lease'],
    required: true
  },
  price: {
    type: Number,
    required: [true, 'Please provide price']
  },
  currency: {
    type: String,
    enum: ['KES', 'UGX', 'TZS', 'USD'],
    default: 'KES'
  },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: true,
      index: '2dsphere'
    },
    address: {
      type: String,
      required: true
    },
    city: {
      type: String,
      required: true
    },
    country: {
      type: String,
      required: true
    },
    neighborhood: String,
    zipCode: String
  },
  amenities: [{
    type: String,
    enum: [
      'swimming-pool', 'gym', 'parking', 'security', 'garden',
      'wifi', 'air-conditioning', 'elevator', 'laundry',
      'generator', 'water-heater', 'furnished', 'pet-friendly',
      'balcony', 'fireplace', 'storage', 'playground'
    ]
  }],
  specifications: {
    bedrooms: {
      type: Number,
      min: 0
    },
    bathrooms: {
      type: Number,
      min: 0
    },
    squareFeet: Number,
    lotSize: Number,
    yearBuilt: Number,
    floors: Number
  },
  images: [{
    url: String,
    publicId: String,
    isPrimary: {
      type: Boolean,
      default: false
    },
    caption: String
  }],
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  agent: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Agent'
  },
  status: {
    type: String,
    enum: ['draft', 'pending', 'approved', 'rejected', 'suspended', 'sold', 'rented'],
    default: 'pending'
  },
  featured: {
    type: Boolean,
    default: false
  },
  views: {
    type: Number,
    default: 0
  },
  contacts: {
    type: Number,
    default: 0
  },
  aiOptimized: {
    type: Boolean,
    default: false
  },
  translations: {
    sw: {
      title: String,
      description: String
    },
    en: {
      title: String,
      description: String
    }
  },
  tags: [String],
  virtualTour: String,
  videoTour: String,
  floorPlans: [{
    url: String,
    caption: String
  }],
  availability: {
    availableFrom: Date,
    availableUntil: Date
  },
  keywords: [String]
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Create 2dsphere index for location-based queries
propertySchema.index({ 'location.coordinates': '2dsphere' });

// Virtual for reviews
propertySchema.virtual('reviews', {
  ref: 'Review',
  localField: '_id',
  foreignField: 'property'
});

// Middleware to update status
propertySchema.pre('save', function(next) {
  if (this.category === 'sold' || this.category === 'rented') {
    this.status = this.category;
  }
  next();
});

module.exports = mongoose.model('Property', propertySchema);