const rateLimit = require('express-rate-limit');

// General rate limiter for API endpoints
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: {
    success: false,
    message: 'Too many requests from this IP, please try again after 15 minutes'
  },
  standardHeaders: true,
  legacyHeaders: false
});

// Strict rate limiter for authentication endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Limit each IP to 5 requests per windowMs
  message: {
    success: false,
    message: 'Too many authentication attempts, please try again after 15 minutes'
  },
  standardHeaders: true,
  legacyHeaders: false
});

// Property creation rate limiter
const propertyCreationLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10, // Limit each IP to 10 property creations per hour
  message: {
    success: false,
    message: 'Too many property creations, please try again after 1 hour'
  },
  standardHeaders: true,
  legacyHeaders: false
});

// Payment endpoint rate limiter
const paymentLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 20, // Limit each IP to 20 payment attempts per hour
  message: {
    success: false,
    message: 'Too many payment attempts, please try again after 1 hour'
  },
  standardHeaders: true,
  legacyHeaders: false
});

// Admin endpoint rate limiter (more restrictive)
const adminLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 100, // Limit each IP to 100 admin requests per hour
  message: {
    success: false,
    message: 'Too many admin requests, please try again after 1 hour'
  },
  standardHeaders: true,
  legacyHeaders: false
});

// Export rate limiters
module.exports = {
  apiLimiter,
  authLimiter,
  propertyCreationLimiter,
  paymentLimiter,
  adminLimiter
};