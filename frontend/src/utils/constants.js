// Application constants

// API Configuration
export const API_CONFIG = {
  BASE_URL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  TIMEOUT: 30000, // 30 seconds
  RETRY_ATTEMPTS: 3,
  CACHE_TTL: 5 * 60 * 1000, // 5 minutes
};

// User Roles
export const USER_ROLES = {
  USER: 'user',
  AGENT: 'agent',
  LANDLORD: 'landlord',
  ADMIN: 'admin',
};

// Property Types
export const PROPERTY_TYPES = {
  RESIDENTIAL: 'residential',
  COMMERCIAL: 'commercial',
  LAND: 'land',
  WAREHOUSE: 'warehouse',
  GARDEN: 'garden',
  APARTMENT: 'apartment',
  HOUSE: 'house',
  OFFICE: 'office',
  TOWNHOUSE: 'townhouse',
  VILLA: 'villa',
};

// Property Categories
export const PROPERTY_CATEGORIES = {
  RENT: 'rent',
  SALE: 'sale',
  LEASE: 'lease',
};

// Property Statuses
export const PROPERTY_STATUS = {
  DRAFT: 'draft',
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  SUSPENDED: 'suspended',
  SOLD: 'sold',
  RENTED: 'rented',
};

// Currency Codes
export const CURRENCIES = {
  KES: 'KES', // Kenyan Shilling
  USD: 'USD', // US Dollar
  UGX: 'UGX', // Ugandan Shilling
  TZS: 'TZS', // Tanzanian Shilling
};

// Countries
export const COUNTRIES = [
  { code: 'KE', name: 'Kenya', currency: 'KES', language: 'sw' },
  { code: 'UG', name: 'Uganda', currency: 'UGX', language: 'en' },
  { code: 'TZ', name: 'Tanzania', currency: 'TZS', language: 'sw' },
  { code: 'RW', name: 'Rwanda', currency: 'RWF', language: 'en' },
  { code: 'BI', name: 'Burundi', currency: 'BIF', language: 'fr' },
];

// Languages
export const LANGUAGES = {
  ENGLISH: 'en',
  SWAHILI: 'sw',
  FRENCH: 'fr',
  KINYARWANDA: 'rw',
  LUGANDA: 'lg',
};

// Subscription Plans
export const SUBSCRIPTION_PLANS = {
  BASIC: 'basic',
  PROFESSIONAL: 'professional',
  ENTERPRISE: 'enterprise',
  FREE_TRIAL: 'free-trial',
};

// Subscription Intervals
export const SUBSCRIPTION_INTERVALS = {
  MONTHLY: 'monthly',
  QUARTERLY: 'quarterly',
  YEARLY: 'yearly',
};

// Payment Methods
export const PAYMENT_METHODS = {
  MPESA: 'mpesa',
  STRIPE: 'stripe',
  AIRTEL_MONEY: 'airtel-money',
  BANK_TRANSFER: 'bank-transfer',
  CASH: 'cash',
};

// Amenities
export const AMENITIES = [
  'swimming-pool',
  'gym',
  'parking',
  'security',
  'garden',
  'wifi',
  'air-conditioning',
  'elevator',
  'laundry',
  'generator',
  'water-heater',
  'furnished',
  'pet-friendly',
  'balcony',
  'fireplace',
  'storage',
  'playground',
  'conference-room',
  'spa',
  'tennis-court',
  'basketball-court',
  'bbq-area',
  'rooftop',
  'jacuzzi',
  'sauna',
];

// Property Specifications
export const PROPERTY_SPECIFICATIONS = {
  BEDROOMS: 'bedrooms',
  BATHROOMS: 'bathrooms',
  SQUARE_FEET: 'squareFeet',
  LOT_SIZE: 'lotSize',
  YEAR_BUILT: 'yearBuilt',
  FLOORS: 'floors',
  GARAGE: 'garage',
};

// Review Categories
export const REVIEW_CATEGORIES = [
  'accuracy',
  'communication',
  'cleanliness',
  'location',
  'value',
  'amenities',
  'safety',
  'maintenance',
];

// Document Types
export const DOCUMENT_TYPES = {
  ID: 'id',
  PASSPORT: 'passport',
  LICENSE: 'license',
  BUSINESS_REGISTRATION: 'business-registration',
  CERTIFICATE: 'certificate',
  OTHER: 'other',
};

// Transaction Types
export const TRANSACTION_TYPES = {
  SUBSCRIPTION: 'subscription',
  FEATURED_LISTING: 'featured_listing',
  PROPERTY_PROMOTION: 'property_promotion',
  VERIFICATION_FEE: 'verification_fee',
  REFUND: 'refund',
};

// Transaction Statuses
export const TRANSACTION_STATUS = {
  PENDING: 'pending',
  COMPLETED: 'completed',
  FAILED: 'failed',
  REFUNDED: 'refunded',
  CANCELLED: 'cancelled',
};

// Notification Types
export const NOTIFICATION_TYPES = {
  PROPERTY_APPROVED: 'property_approved',
  PROPERTY_REJECTED: 'property_rejected',
  NEW_MESSAGE: 'new_message',
  NEW_REVIEW: 'new_review',
  SUBSCRIPTION_EXPIRING: 'subscription_expiring',
  PAYMENT_SUCCESS: 'payment_success',
  PAYMENT_FAILED: 'payment_failed',
  AGENT_VERIFIED: 'agent_verified',
  ADMIN_ALERT: 'admin_alert',
};

// Map Configuration
export const MAP_CONFIG = {
  DEFAULT_CENTER: [-1.286389, 36.817223], // Nairobi coordinates
  DEFAULT_ZOOM: 13,
  MAX_ZOOM: 18,
  MIN_ZOOM: 3,
  TILE_URL: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
  ATTRIBUTION: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
};

// Pagination
export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 10,
  PROPERTIES_PER_PAGE: 12,
  AGENTS_PER_PAGE: 12,
  REVIEWS_PER_PAGE: 10,
};

// File Upload
export const FILE_UPLOAD = {
  MAX_SIZE: 5 * 1024 * 1024, // 5MB
  ALLOWED_TYPES: ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'],
  MAX_FILES: 10,
};

// Validation Rules
export const VALIDATION_RULES = {
  NAME: {
    MIN_LENGTH: 2,
    MAX_LENGTH: 100,
  },
  EMAIL: {
    MAX_LENGTH: 255,
  },
  PASSWORD: {
    MIN_LENGTH: 8,
    MAX_LENGTH: 128,
  },
  PHONE: {
    MIN_LENGTH: 10,
    MAX_LENGTH: 15,
  },
  TITLE: {
    MIN_LENGTH: 10,
    MAX_LENGTH: 200,
  },
  DESCRIPTION: {
    MIN_LENGTH: 50,
    MAX_LENGTH: 5000,
  },
  ADDRESS: {
    MIN_LENGTH: 10,
    MAX_LENGTH: 500,
  },
};

// Date Formats
export const DATE_FORMATS = {
  DISPLAY: 'DD MMM YYYY',
  DISPLAY_WITH_TIME: 'DD MMM YYYY, HH:mm',
  API: 'YYYY-MM-DD',
  API_WITH_TIME: 'YYYY-MM-DDTHH:mm:ssZ',
};

// Price Ranges for Filtering
export const PRICE_RANGES = {
  RENT: [
    { label: 'Under KES 10,000', min: 0, max: 10000 },
    { label: 'KES 10,000 - KES 30,000', min: 10000, max: 30000 },
    { label: 'KES 30,000 - KES 50,000', min: 30000, max: 50000 },
    { label: 'KES 50,000 - KES 100,000', min: 50000, max: 100000 },
    { label: 'Over KES 100,000', min: 100000, max: null },
  ],
  SALE: [
    { label: 'Under KES 1M', min: 0, max: 1000000 },
    { label: 'KES 1M - KES 5M', min: 1000000, max: 5000000 },
    { label: 'KES 5M - KES 10M', min: 5000000, max: 10000000 },
    { label: 'KES 10M - KES 50M', min: 10000000, max: 50000000 },
    { label: 'Over KES 50M', min: 50000000, max: null },
  ],
};

// Sort Options
export const SORT_OPTIONS = {
  NEWEST: 'newest',
  PRICE_ASC: 'price_asc',
  PRICE_DESC: 'price_desc',
  FEATURED: 'featured',
  RATING: 'rating',
  EXPERIENCE: 'experience',
};

// Theme Configuration
export const THEME = {
  COLORS: {
    PRIMARY: {
      50: '#f0f9ff',
      100: '#e0f2fe',
      200: '#bae6fd',
      300: '#7dd3fc',
      400: '#38bdf8',
      500: '#0ea5e9',
      600: '#0284c7',
      700: '#0369a1',
      800: '#075985',
      900: '#0c4a6e',
    },
    SECONDARY: {
      50: '#f8fafc',
      100: '#f1f5f9',
      200: '#e2e8f0',
      300: '#cbd5e1',
      400: '#94a3b8',
      500: '#64748b',
      600: '#475569',
      700: '#334155',
      800: '#1e293b',
      900: '#0f172a',
    },
    SUCCESS: {
      50: '#f0fdf4',
      100: '#dcfce7',
      200: '#bbf7d0',
      300: '#86efac',
      400: '#4ade80',
      500: '#22c55e',
      600: '#16a34a',
      700: '#15803d',
      800: '#166534',
      900: '#14532d',
    },
    ERROR: {
      50: '#fef2f2',
      100: '#fee2e2',
      200: '#fecaca',
      300: '#fca5a5',
      400: '#f87171',
      500: '#ef4444',
      600: '#dc2626',
      700: '#b91c1c',
      800: '#991b1b',
      900: '#7f1d1d',
    },
    WARNING: {
      50: '#fffbeb',
      100: '#fef3c7',
      200: '#fde68a',
      300: '#fcd34d',
      400: '#fbbf24',
      500: '#f59e0b',
      600: '#d97706',
      700: '#b45309',
      800: '#92400e',
      900: '#78350f',
    },
  },
  FONT_SIZES: {
    xs: '0.75rem',
    sm: '0.875rem',
    base: '1rem',
    lg: '1.125rem',
    xl: '1.25rem',
    '2xl': '1.5rem',
    '3xl': '1.875rem',
    '4xl': '2.25rem',
    '5xl': '3rem',
  },
  SPACING: {
    0: '0',
    1: '0.25rem',
    2: '0.5rem',
    3: '0.75rem',
    4: '1rem',
    5: '1.25rem',
    6: '1.5rem',
    8: '2rem',
    10: '2.5rem',
    12: '3rem',
    16: '4rem',
    20: '5rem',
    24: '6rem',
    32: '8rem',
  },
};

// Local Storage Keys
export const STORAGE_KEYS = {
  TOKEN: 'token',
  USER: 'user',
  LANGUAGE: 'language',
  THEME: 'theme',
  CART: 'cart',
  RECENT_SEARCHES: 'recent_searches',
  SAVED_PROPERTIES: 'saved_properties',
};

// Export all constants as a single object
export default {
  API_CONFIG,
  USER_ROLES,
  PROPERTY_TYPES,
  PROPERTY_CATEGORIES,
  PROPERTY_STATUS,
  CURRENCIES,
  COUNTRIES,
  LANGUAGES,
  SUBSCRIPTION_PLANS,
  SUBSCRIPTION_INTERVALS,
  PAYMENT_METHODS,
  AMENITIES,
  PROPERTY_SPECIFICATIONS,
  REVIEW_CATEGORIES,
  DOCUMENT_TYPES,
  TRANSACTION_TYPES,
  TRANSACTION_STATUS,
  NOTIFICATION_TYPES,
  MAP_CONFIG,
  PAGINATION,
  FILE_UPLOAD,
  VALIDATION_RULES,
  DATE_FORMATS,
  PRICE_RANGES,
  SORT_OPTIONS,
  THEME,
  STORAGE_KEYS,
};