const Subscription = require('../models/Subscription');
const User = require('../models/User');
const Agent = require('../models/Agent');
const Transaction = require('../models/Transaction');
const mpesaService = require('../services/mpesaService');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

// @desc    Get available subscription plans
// @route   GET /api/subscriptions/plans
// @access  Public
const getPlans = async (req, res) => {
  try {
    const plans = {
      basic: {
        name: 'Basic',
        description: 'For individual property owners',
        monthly: 1999,
        quarterly: 4999,
        yearly: 15999,
        features: [
          '5 Property Listings',
          'Basic Analytics Dashboard',
          'Email Support',
          'Property Verification',
          'Standard Listing Duration (30 days)',
          'Mobile App Access'
        ],
        limits: {
          properties: 5,
          imagesPerProperty: 10,
          featuredListings: 0
        }
      },
      professional: {
        name: 'Professional',
        description: 'For real estate agents',
        monthly: 4999,
        quarterly: 12999,
        yearly: 42999,
        features: [
          '25 Property Listings',
          'Advanced Analytics Dashboard',
          'Email & Phone Support',
          'Priority Property Verification',
          '5 Featured Listings',
          'AI-Powered Listing Optimization',
          'Lead Management Tools',
          'Performance Reports',
          'Custom Agent Profile Page',
          'Mobile App Access'
        ],
        limits: {
          properties: 25,
          imagesPerProperty: 15,
          featuredListings: 5
        }
      },
      enterprise: {
        name: 'Enterprise',
        description: 'For agencies and large portfolios',
        monthly: 9999,
        quarterly: 25999,
        yearly: 89999,
        features: [
          'Unlimited Property Listings',
          'Full Analytics Suite',
          '24/7 Priority Support',
          'Instant Property Verification',
          'Unlimited Featured Listings',
          'Advanced AI Optimization',
          'Team Management (Up to 5 users)',
          'Custom Reports & API Access',
          'Dedicated Account Manager',
          'Custom Domain & Branding',
          'Bulk Upload Tools',
          'Market Insights & Analytics'
        ],
        limits: {
          properties: null, // Unlimited
          imagesPerProperty: 25,
          featuredListings: null // Unlimited
        }
      },
      'free-trial': {
        name: 'Free Trial',
        description: '14-day trial of Professional features',
        monthly: 0,
        quarterly: 0,
        yearly: 0,
        features: [
          '5 Property Listings',
          'Basic Analytics Dashboard',
          'Email Support',
          'Property Verification',
          'All Professional Features',
          'No credit card required'
        ],
        limits: {
          properties: 5,
          imagesPerProperty: 10,
          featuredListings: 2
        },
        trialDays: 14
      }
    };

    res.status(200).json({
      success: true,
      data: plans
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Create new subscription
// @route   POST /api/subscriptions/subscribe
// @access  Private
const createSubscription = async (req, res) => {
  try {
    const { plan, interval, paymentMethod } = req.body;
    
    // Validate plan
    const plans = await getPlans();
    if (!plans.data[plan]) {
      return res.status(400).json({
        success: false,
        message: 'Invalid subscription plan'
      });
    }

    // Check if user already has active subscription
    const existingSubscription = await Subscription.findOne({
      user: req.user.id,
      status: 'active'
    });

    if (existingSubscription) {
      return res.status(400).json({
        success: false,
        message: 'You already have an active subscription'
      });
    }

    // Calculate price based on interval
    const price = plans.data[plan][interval];
    const currency = 'KES'; // Default currency

    // Create subscription record
    const subscription = await Subscription.create({
      user: req.user.id,
      plan,
      price,
      currency,
      interval,
      paymentMethod,
      status: 'pending',
      startDate: new Date(),
      features: getPlanFeatures(plan),
      metadata: {
        plan,
        interval,
        originalPrice: price
      }
    });

    // Handle different payment methods
    let paymentResult;
    
    switch (paymentMethod) {
      case 'mpesa':
        paymentResult = await handleMpesaPayment(req.user, subscription, price);
        break;
      
      case 'stripe':
        paymentResult = await handleStripePayment(req.user, subscription, price);
        break;
      
      case 'bank-transfer':
        // Generate bank transfer details
        paymentResult = await handleBankTransfer(subscription);
        break;
      
      default:
        throw new Error('Unsupported payment method');
    }

    // Update subscription with payment details
    subscription.transactionId = paymentResult.transactionId;
    subscription.reference = paymentResult.reference;
    await subscription.save();

    // Create transaction record
    const transaction = await Transaction.create({
      user: req.user.id,
      type: 'subscription',
      amount: price,
      currency,
      paymentMethod,
      status: paymentResult.status || 'pending',
      reference: paymentResult.reference,
      metadata: {
        subscriptionId: subscription._id,
        plan,
        interval,
        description: `${plan} subscription (${interval})`
      },
      paymentDetails: paymentResult.details || {}
    });

    // If payment is completed, activate subscription
    if (paymentResult.status === 'completed') {
      await activateSubscription(subscription, transaction);
    }

    res.status(201).json({
      success: true,
      data: {
        subscription,
        transaction,
        paymentInstructions: paymentResult.instructions
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get user's current subscription
// @route   GET /api/subscriptions/my-subscription
// @access  Private
const getMySubscription = async (req, res) => {
  try {
    const subscription = await Subscription.findOne({
      user: req.user.id,
      status: { $in: ['active', 'pending'] }
    })
    .populate('user', 'name email')
    .sort('-createdAt');

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: 'No active subscription found'
      });
    }

    // Get upcoming invoice for Stripe
    let upcomingInvoice = null;
    if (subscription.paymentMethod === 'stripe' && subscription.transactionId) {
      try {
        upcomingInvoice = await stripe.invoices.retrieveUpcoming({
          customer: subscription.transactionId
        });
      } catch (error) {
        // Silent fail - invoice may not exist yet
      }
    }

    // Calculate days until renewal
    const now = new Date();
    const endDate = new Date(subscription.endDate);
    const daysUntilRenewal = Math.ceil((endDate - now) / (1000 * 60 * 60 * 24));

    res.status(200).json({
      success: true,
      data: {
        subscription,
        upcomingInvoice,
        daysUntilRenewal,
        isExpiringSoon: daysUntilRenewal <= 7
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update subscription
// @route   PUT /api/subscriptions/update
// @access  Private
const updateSubscription = async (req, res) => {
  try {
    const { plan, interval, autoRenew } = req.body;
    
    const subscription = await Subscription.findOne({
      user: req.user.id,
      status: 'active'
    });

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: 'No active subscription found'
      });
    }

    // Update fields
    if (plan) {
      const plans = await getPlans();
      if (!plans.data[plan]) {
        return res.status(400).json({
          success: false,
          message: 'Invalid subscription plan'
        });
      }
      subscription.plan = plan;
      subscription.price = plans.data[plan][interval || subscription.interval];
      subscription.features = getPlanFeatures(plan);
    }

    if (interval) {
      subscription.interval = interval;
      subscription.price = plans.data[subscription.plan][interval];
      
      // Update end date
      const start = subscription.startDate;
      let months = 1;
      if (interval === 'quarterly') months = 3;
      if (interval === 'yearly') months = 12;
      
      subscription.endDate = new Date(start);
      subscription.endDate.setMonth(subscription.endDate.getMonth() + months);
    }

    if (autoRenew !== undefined) {
      subscription.autoRenew = autoRenew;
    }

    await subscription.save();

    res.status(200).json({
      success: true,
      data: subscription
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Cancel subscription
// @route   POST /api/subscriptions/cancel
// @access  Private
const cancelSubscription = async (req, res) => {
  try {
    const { cancellationReason } = req.body;
    
    const subscription = await Subscription.findOne({
      user: req.user.id,
      status: 'active'
    });

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: 'No active subscription found'
      });
    }

    // Update subscription
    subscription.status = 'cancelled';
    subscription.cancellationReason = cancellationReason;
    subscription.cancelledAt = new Date();
    subscription.autoRenew = false;
    
    await subscription.save();

    // Cancel payment method specific subscriptions
    if (subscription.paymentMethod === 'stripe' && subscription.transactionId) {
      try {
        await stripe.subscriptions.cancel(subscription.transactionId);
      } catch (error) {
        console.error('Error cancelling Stripe subscription:', error);
      }
    }

    // Update user's agent status if applicable
    const agent = await Agent.findOne({ user: req.user.id });
    if (agent) {
      agent.subscription = null;
      await agent.save();
    }

    res.status(200).json({
      success: true,
      message: 'Subscription cancelled successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get payment methods
// @route   GET /api/subscriptions/payment-methods
// @access  Private
const getPaymentMethods = async (req, res) => {
  try {
    const paymentMethods = [
      {
        id: 'mpesa',
        name: 'M-Pesa',
        description: 'Mobile money payment (Kenya only)',
        icon: '📱',
        countries: ['Kenya'],
        instructions: 'You will receive an M-Pesa prompt on your phone'
      },
      {
        id: 'stripe',
        name: 'Credit/Debit Card',
        description: 'Pay with Visa, Mastercard, or American Express',
        icon: '💳',
        countries: ['All'],
        instructions: 'Secure payment via Stripe'
      },
      {
        id: 'bank-transfer',
        name: 'Bank Transfer',
        description: 'Direct bank transfer',
        icon: '🏦',
        countries: ['All'],
        instructions: 'We will provide bank details for transfer'
      }
    ];

    // Filter by user's country
    const user = await User.findById(req.user.id);
    const filteredMethods = paymentMethods.filter(method => 
      method.countries.includes('All') || method.countries.includes(user.country)
    );

    res.status(200).json({
      success: true,
      data: filteredMethods
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Create Stripe payment intent
// @route   POST /api/subscriptions/create-payment-intent
// @access  Private
const createPaymentIntent = async (req, res) => {
  try {
    const { amount, currency = 'KES' } = req.body;
    
    // Convert KES to USD for Stripe (Stripe doesn't support KES directly)
    let stripeAmount = amount;
    let stripeCurrency = currency;
    
    if (currency === 'KES') {
      // Convert KES to USD (approximate rate)
      stripeAmount = Math.round(amount / 150); // 1 USD ≈ 150 KES
      stripeCurrency = 'USD';
    }

    const paymentIntent = await stripe.paymentIntents.create({
      amount: stripeAmount * 100, // Stripe expects amount in cents
      currency: stripeCurrency,
      metadata: {
        userId: req.user.id.toString(),
        originalAmount: amount,
        originalCurrency: currency
      }
    });

    res.status(200).json({
      success: true,
      data: {
        clientSecret: paymentIntent.client_secret,
        amount: stripeAmount,
        currency: stripeCurrency
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Handle M-Pesa callback
// @route   POST /api/subscriptions/mpesa-callback
// @access  Public
const handleMpesaCallback = async (req, res) => {
  try {
    const callbackData = req.body;
    
    // Validate callback
    const validationResult = await mpesaService.validateCallback(callbackData);
    
    if (validationResult.success) {
      const { amount, receiptNumber, phoneNumber } = validationResult.data;
      
      // Find subscription by reference
      const subscription = await Subscription.findOne({
        reference: callbackData.Body.stkCallback.CheckoutRequestID
      });
      
      if (subscription) {
        // Update subscription status
        subscription.status = 'active';
        subscription.paymentStatus = 'completed';
        await subscription.save();
        
        // Create transaction record
        await Transaction.create({
          user: subscription.user,
          type: 'subscription',
          amount,
          currency: 'KES',
          paymentMethod: 'mpesa',
          status: 'completed',
          reference: receiptNumber,
          paymentDetails: {
            mpesaReceiptNumber: receiptNumber,
            phoneNumber
          },
          metadata: {
            subscriptionId: subscription._id,
            plan: subscription.plan
          },
          completedAt: new Date()
        });
        
        // Activate subscription
        await activateSubscription(subscription);
      }
    }
    
    res.status(200).json({ ResultCode: 0, ResultDesc: "Success" });
  } catch (error) {
    console.error('M-Pesa callback error:', error);
    res.status(200).json({ ResultCode: 1, ResultDesc: "Failed" });
  }
};

// @desc    Handle Stripe webhook
// @route   POST /api/subscriptions/stripe-webhook
// @access  Public
const handleStripeWebhook = async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  try {
    switch (event.type) {
      case 'payment_intent.succeeded':
        await handlePaymentIntentSucceeded(event.data.object);
        break;
      
      case 'invoice.payment_succeeded':
        await handleInvoicePaymentSucceeded(event.data.object);
        break;
      
      case 'customer.subscription.deleted':
        await handleSubscriptionDeleted(event.data.object);
        break;
    }

    res.json({ received: true });
  } catch (error) {
    console.error('Webhook handler error:', error);
    res.status(500).json({ error: error.message });
  }
};

// Helper functions
const getPlanFeatures = (plan) => {
  const features = {
    basic: [
      { name: 'property_listings', value: 5, enabled: true },
      { name: 'analytics', value: 'basic', enabled: true },
      { name: 'support', value: 'email', enabled: true },
      { name: 'featured_listings', value: 0, enabled: false }
    ],
    professional: [
      { name: 'property_listings', value: 25, enabled: true },
      { name: 'analytics', value: 'advanced', enabled: true },
      { name: 'support', value: 'priority', enabled: true },
      { name: 'featured_listings', value: 5, enabled: true },
      { name: 'ai_optimization', value: true, enabled: true }
    ],
    enterprise: [
      { name: 'property_listings', value: null, enabled: true }, // Unlimited
      { name: 'analytics', value: 'full', enabled: true },
      { name: 'support', value: '24/7', enabled: true },
      { name: 'featured_listings', value: null, enabled: true }, // Unlimited
      { name: 'ai_optimization', value: true, enabled: true },
      { name: 'team_members', value: 5, enabled: true }
    ]
  };
  
  return features[plan] || features.basic;
};

const handleMpesaPayment = async (user, subscription, amount) => {
  const phone = user.phone;
  const accountReference = `SUB-${subscription._id}`;
  const transactionDesc = `${subscription.plan} subscription`;
  
  const result = await mpesaService.stkPush(phone, amount, accountReference, transactionDesc);
  
  return {
    transactionId: result.data?.CheckoutRequestID,
    reference: result.data?.CheckoutRequestID,
    status: 'pending',
    instructions: 'Check your phone for M-Pesa prompt',
    details: result.data
  };
};

const handleStripePayment = async (user, subscription, amount) => {
  // Create Stripe customer if not exists
  let stripeCustomer;
  const existingCustomers = await stripe.customers.list({
    email: user.email,
    limit: 1
  });
  
  if (existingCustomers.data.length > 0) {
    stripeCustomer = existingCustomers.data[0];
  } else {
    stripeCustomer = await stripe.customers.create({
      email: user.email,
      name: user.name,
      metadata: {
        userId: user._id.toString()
      }
    });
  }
  
  // Convert amount to USD if KES
  let stripeAmount = amount;
  let stripeCurrency = 'USD';
  
  if (subscription.currency === 'KES') {
    stripeAmount = Math.round(amount / 150); // Approximate conversion
  }
  
  // Create subscription in Stripe
  const stripeSubscription = await stripe.subscriptions.create({
    customer: stripeCustomer.id,
    items: [{
      price_data: {
        currency: stripeCurrency,
        product_data: {
          name: `${subscription.plan} Plan`,
          description: `Jenga Homes ${subscription.plan} subscription`
        },
        unit_amount: stripeAmount * 100,
        recurring: {
          interval: subscription.interval
        }
      }
    }],
    metadata: {
      subscriptionId: subscription._id.toString(),
      userId: user._id.toString()
    },
    payment_behavior: 'default_incomplete',
    expand: ['latest_invoice.payment_intent']
  });
  
  return {
    transactionId: stripeSubscription.id,
    reference: stripeSubscription.latest_invoice.payment_intent?.client_secret,
    status: 'pending',
    instructions: 'Complete payment with your card',
    details: {
      stripeCustomerId: stripeCustomer.id,
      stripeSubscriptionId: stripeSubscription.id
    }
  };
};

const handleBankTransfer = (subscription) => {
  const bankDetails = {
    bankName: 'Equity Bank Kenya',
    accountName: 'Jenga Homes Ltd',
    accountNumber: '1234567890',
    branch: 'Nairobi Central',
    swiftCode: 'EQBLKENA',
    reference: `SUB-${subscription._id}`
  };
  
  return {
    transactionId: `BANK-${subscription._id}`,
    reference: bankDetails.reference,
    status: 'pending',
    instructions: `Transfer KES ${subscription.price} to:\nBank: ${bankDetails.bankName}\nAccount: ${bankDetails.accountName}\nAccount No: ${bankDetails.accountNumber}\nReference: ${bankDetails.reference}`,
    details: bankDetails
  };
};

const activateSubscription = async (subscription, transaction) => {
  // Update subscription status
  subscription.status = 'active';
  subscription.paymentStatus = 'completed';
  await subscription.save();
  
  // Update agent's subscription reference if user is an agent
  const agent = await Agent.findOne({ user: subscription.user });
  if (agent) {
    agent.subscription = subscription._id;
    await agent.save();
  }
  
  // Send confirmation email
  const user = await User.findById(subscription.user);
  // await sendSubscriptionEmail(user, subscription);
  
  console.log(`Subscription ${subscription._id} activated for user ${user.email}`);
};

// Stripe webhook handlers
const handlePaymentIntentSucceeded = async (paymentIntent) => {
  const subscriptionId = paymentIntent.metadata.subscriptionId;
  
  if (subscriptionId) {
    const subscription = await Subscription.findById(subscriptionId);
    if (subscription) {
      await activateSubscription(subscription);
    }
  }
};

const handleInvoicePaymentSucceeded = async (invoice) => {
  // Handle recurring payment success
  const subscriptionId = invoice.subscription;
  
  if (subscriptionId) {
    // Find our subscription record
    const subscription = await Subscription.findOne({
      transactionId: subscriptionId
    });
    
    if (subscription) {
      // Extend subscription end date
      const months = subscription.interval === 'yearly' ? 12 : 
                    subscription.interval === 'quarterly' ? 3 : 1;
      
      subscription.endDate = new Date();
      subscription.endDate.setMonth(subscription.endDate.getMonth() + months);
      await subscription.save();
      
      // Create transaction record for renewal
      await Transaction.create({
        user: subscription.user,
        type: 'subscription',
        amount: subscription.price,
        currency: subscription.currency,
        paymentMethod: 'stripe',
        status: 'completed',
        reference: invoice.id,
        paymentDetails: {
          stripeInvoiceId: invoice.id,
          stripeSubscriptionId: subscriptionId
        },
        metadata: {
          subscriptionId: subscription._id,
          plan: subscription.plan,
          description: 'Subscription renewal'
        },
        completedAt: new Date()
      });
    }
  }
};

const handleSubscriptionDeleted = async (stripeSubscription) => {
  // Find and cancel our subscription record
  const subscription = await Subscription.findOne({
    transactionId: stripeSubscription.id
  });
  
  if (subscription) {
    subscription.status = 'cancelled';
    subscription.cancelledAt = new Date();
    await subscription.save();
  }
};

module.exports = {
  getPlans,
  createSubscription,
  getMySubscription,
  updateSubscription,
  cancelSubscription,
  getPaymentMethods,
  createPaymentIntent,
  handleMpesaCallback,
  handleStripeWebhook
};