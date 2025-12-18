const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: ['subscription', 'featured_listing', 'property_promotion', 'verification_fee'],
    required: true
  },
  amount: {
    type: Number,
    required: true
  },
  currency: {
    type: String,
    enum: ['KES', 'USD', 'UGX', 'TZS'],
    default: 'KES'
  },
  paymentMethod: {
    type: String,
    enum: ['mpesa', 'stripe', 'airtel-money', 'bank-transfer', 'cash'],
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'completed', 'failed', 'refunded', 'cancelled'],
    default: 'pending'
  },
  reference: {
    type: String,
    unique: true
  },
  paymentDetails: {
    mpesaReceiptNumber: String,
    checkoutRequestID: String,
    stripePaymentIntentId: String,
    stripeChargeId: String,
    airtelTransactionId: String,
    bankReference: String
  },
  metadata: {
    propertyId: mongoose.Schema.Types.ObjectId,
    subscriptionId: mongoose.Schema.Types.ObjectId,
    agentId: mongoose.Schema.Types.ObjectId,
    description: String,
    plan: String,
    billingCycle: String
  },
  initiatedAt: {
    type: Date,
    default: Date.now
  },
  completedAt: Date,
  failureReason: String,
  refundedAt: Date,
  refundReason: String,
  receiptUrl: String,
  ipAddress: String,
  userAgent: String
}, {
  timestamps: true
});

// Indexes for efficient querying
transactionSchema.index({ user: 1, createdAt: -1 });
transactionSchema.index({ status: 1 });
transactionSchema.index({ reference: 1 });
transactionSchema.index({ 'paymentDetails.mpesaReceiptNumber': 1 });
transactionSchema.index({ createdAt: 1 });

// Virtual for formatted amount
transactionSchema.virtual('formattedAmount').get(function() {
  return new Intl.NumberFormat('en-KE', {
    style: 'currency',
    currency: this.currency
  }).format(this.amount);
});

// Pre-save middleware to generate reference
transactionSchema.pre('save', async function(next) {
  if (!this.reference) {
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substr(2, 5);
    this.reference = `TXN-${timestamp}-${random}`.toUpperCase();
  }
  next();
});

module.exports = mongoose.model('Transaction', transactionSchema);