const mongoose = require('mongoose');

const subscriptionSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  agent: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Agent'
  },
  plan: {
    type: String,
    enum: ['basic', 'professional', 'enterprise', 'free-trial'],
    required: true
  },
  price: {
    type: Number,
    required: true
  },
  currency: {
    type: String,
    enum: ['KES', 'USD', 'UGX', 'TZS'],
    default: 'KES'
  },
  interval: {
    type: String,
    enum: ['monthly', 'quarterly', 'yearly'],
    default: 'monthly'
  },
  startDate: {
    type: Date,
    required: true,
    default: Date.now
  },
  endDate: {
    type: Date,
    required: true
  },
  status: {
    type: String,
    enum: ['active', 'expired', 'cancelled', 'pending'],
    default: 'pending'
  },
  features: [{
    name: String,
    value: mongoose.Schema.Types.Mixed,
    enabled: Boolean
  }],
  paymentMethod: {
    type: String,
    enum: ['mpesa', 'stripe', 'airtel-money', 'bank-transfer', 'cash'],
    required: true
  },
  transactionId: String,
  reference: String,
  autoRenew: {
    type: Boolean,
    default: false
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'completed', 'failed', 'refunded'],
    default: 'pending'
  },
  receipt: {
    url: String,
    number: String
  },
  cancellationReason: String,
  cancelledAt: Date,
  nextBillingDate: Date,
  trialEndsAt: Date,
  metadata: mongoose.Schema.Types.Mixed
}, {
  timestamps: true
});

// Index for active subscriptions
subscriptionSchema.index({ user: 1, status: 1 });
subscriptionSchema.index({ endDate: 1 });

// Middleware to calculate end date
subscriptionSchema.pre('save', function(next) {
  if (!this.endDate) {
    const start = this.startDate || new Date();
    let months = 1;
    
    if (this.interval === 'quarterly') months = 3;
    if (this.interval === 'yearly') months = 12;
    
    this.endDate = new Date(start);
    this.endDate.setMonth(this.endDate.getMonth() + months);
  }
  
  // Set trial period
  if (this.plan === 'free-trial' && !this.trialEndsAt) {
    this.trialEndsAt = new Date();
    this.trialEndsAt.setDate(this.trialEndsAt.getDate() + 14); // 14-day trial
  }
  
  next();
});

module.exports = mongoose.model('Subscription', subscriptionSchema);