const { translateContent, detectFraud, optimizeContent, generatePropertyDescription, analyzeSentiment } = require('../services/aiService');

// @desc    Translate content
// @route   POST /api/ai/translate
// @access  Private
const translate = async (req, res) => {
  try {
    const { text, targetLanguage } = req.body;
    
    if (!text || !targetLanguage) {
      return res.status(400).json({
        success: false,
        message: 'Please provide text and target language'
      });
    }
    
    const translated = await translateContent(text, targetLanguage);
    
    res.status(200).json({
      success: true,
      data: translated
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Detect fraud in property listing
// @route   POST /api/ai/fraud-detection
// @access  Private (Admin/Agent)
const fraudDetection = async (req, res) => {
  try {
    const { title, description, price, location, phone, email } = req.body;
    
    const fraudScore = await detectFraud({
      title,
      description,
      price,
      location,
      phone,
      email
    });
    
    res.status(200).json({
      success: true,
      data: {
        fraudScore,
        isSuspicious: fraudScore > 70,
        suggestions: fraudScore > 50 ? [
          'Consider verifying property ownership',
          'Check if price is reasonable for location',
          'Verify contact information'
        ] : []
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Optimize property description
// @route   POST /api/ai/optimize
// @access  Private
const optimize = async (req, res) => {
  try {
    const { title, description, type, category, location } = req.body;
    
    const optimized = await optimizeContent(title, description, type, category, location);
    
    res.status(200).json({
      success: true,
      data: optimized
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Generate property description
// @route   POST /api/ai/generate-description
// @access  Private
const generateDescription = async (req, res) => {
  try {
    const { type, category, location, bedrooms, bathrooms, amenities, price } = req.body;
    
    const description = await generatePropertyDescription({
      type,
      category,
      location,
      bedrooms,
      bathrooms,
      amenities,
      price
    });
    
    res.status(200).json({
      success: true,
      data: description
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Analyze sentiment of reviews
// @route   POST /api/ai/sentiment-analysis
// @access  Private (Admin/Agent)
const sentimentAnalysis = async (req, res) => {
  try {
    const { reviews } = req.body;
    
    if (!Array.isArray(reviews) || reviews.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide an array of reviews'
      });
    }
    
    const sentiment = await analyzeSentiment(reviews);
    
    res.status(200).json({
      success: true,
      data: sentiment
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get legal information for country
// @route   GET /api/ai/legal/:country
// @access  Public
const getLegalInfo = async (req, res) => {
  try {
    const { country } = req.params;
    
    const legalInfo = await getLegalInformation(country);
    
    res.status(200).json({
      success: true,
      data: legalInfo
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Smart pricing recommendation
// @route   POST /api/ai/pricing-recommendation
// @access  Private (Agent/Landlord)
const pricingRecommendation = async (req, res) => {
  try {
    const { type, location, specifications, amenities, marketTrends } = req.body;
    
    const recommendation = await getPricingRecommendation({
      type,
      location,
      specifications,
      amenities,
      marketTrends
    });
    
    res.status(200).json({
      success: true,
      data: recommendation
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  translate,
  fraudDetection,
  optimize,
  generateDescription,
  sentimentAnalysis,
  getLegalInfo,
  pricingRecommendation
};