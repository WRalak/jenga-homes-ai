import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery, useMutation } from 'react-query';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import PropertyMap from '../components/property/PropertyMap';
import {
  ArrowLeft,
  Heart,
  Share2,
  Eye,
  Phone,
  Mail,
  MapPin,
  Bed,
  Bath,
  Square,
  Calendar,
  Star,
  CheckCircle,
  Shield,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Download,
  Printer,
  Flag,
  MessageSquare,
  Clock,
  DollarSign,
  Home,
  User,
  Globe,
  Wifi,
  Car,
  Coffee,
  Dumbbell,
  Shield as Security,
  Wind,
  Droplets,
  Tv,
  Utensils
} from 'lucide-react';

const PropertyDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { t } = useLanguage();
  
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isSaved, setIsSaved] = useState(false);
  const [showContactForm, setShowContactForm] = useState(false);
  const [contactMessage, setContactMessage] = useState('');
  const [similarProperties, setSimilarProperties] = useState([]);

  // Fetch property details
  const { data: property, isLoading, error } = useQuery(
    ['property', id],
    async () => {
      const res = await axios.get(`/api/properties/${id}`);
      return res.data.data;
    },
    {
      onSuccess: (data) => {
        // Fetch similar properties
        fetchSimilarProperties(data);
        // Check if property is saved
        checkIfSaved();
      }
    }
  );

  // Fetch similar properties
  const fetchSimilarProperties = async (propertyData) => {
    try {
      const res = await axios.get(`/api/properties/${id}/similar`);
      setSimilarProperties(res.data.data);
    } catch (error) {
      console.error('Error fetching similar properties:', error);
    }
  };

  // Check if property is saved
  const checkIfSaved = async () => {
    if (!user) return;
    try {
      const res = await axios.get(`/api/properties/${id}/saved`);
      setIsSaved(res.data.isSaved);
    } catch (error) {
      console.error('Error checking saved status:', error);
    }
  };

  // Save/Unsave property mutation
  const saveMutation = useMutation(
    async () => {
      if (isSaved) {
        await axios.delete(`/api/properties/${id}/save`);
      } else {
        await axios.post(`/api/properties/${id}/save`);
      }
    },
    {
      onSuccess: () => {
        setIsSaved(!isSaved);
      }
    }
  );

  // Contact owner mutation
  const contactMutation = useMutation(
    async () => {
      await axios.post(`/api/properties/${id}/contact`, {
        message: contactMessage
      });
    },
    {
      onSuccess: () => {
        alert('Message sent successfully!');
        setShowContactForm(false);
        setContactMessage('');
      }
    }
  );

  // Report property mutation
  const reportMutation = useMutation(
    async (reason) => {
      await axios.post(`/api/properties/${id}/report`, { reason });
    },
    {
      onSuccess: () => {
        alert('Property reported. Our team will review it.');
      }
    }
  );

  const handleSaveProperty = () => {
    if (!user) {
      navigate('/login', { state: { from: `/properties/${id}` } });
      return;
    }
    saveMutation.mutate();
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: property?.title,
        text: property?.description?.substring(0, 100),
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert('Link copied to clipboard!');
    }
  };

  const handleContact = () => {
    if (!user) {
      navigate('/login', { state: { from: `/properties/${id}` } });
      return;
    }
    setShowContactForm(true);
  };

  const handleReport = () => {
    const reason = prompt('Please specify the reason for reporting:');
    if (reason) {
      reportMutation.mutate(reason);
    }
  };

  const nextImage = () => {
    if (property?.images?.length) {
      setCurrentImageIndex((prev) => 
        prev === property.images.length - 1 ? 0 : prev + 1
      );
    }
  };

  const prevImage = () => {
    if (property?.images?.length) {
      setCurrentImageIndex((prev) => 
        prev === 0 ? property.images.length - 1 : prev - 1
      );
    }
  };

  const getAmenityIcon = (amenity) => {
    const icons = {
      'swimming-pool': <Droplets className="h-5 w-5" />,
      'gym': <Dumbbell className="h-5 w-5" />,
      'parking': <Car className="h-5 w-5" />,
      'security': <Security className="h-5 w-5" />,
      'garden': <Coffee className="h-5 w-5" />,
      'wifi': <Wifi className="h-5 w-5" />,
      'air-conditioning': <Wind className="h-5 w-5" />,
      'furnished': <Home className="h-5 w-5" />,
      'tv': <Tv className="h-5 w-5" />,
      'kitchen': <Utensils className="h-5 w-5" />,
    };
    return icons[amenity] || <CheckCircle className="h-5 w-5" />;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex bg-[#EBE1D1] items-center justify-center">
        <div className="text-center">
          <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Property Not Found</h1>
          <p className="text-gray-600 mb-6">The property you're looking for doesn't exist or has been removed.</p>
          <button
            onClick={() => navigate('/properties')}
            className="px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
          >
            Browse Properties
          </button>
        </div>
      </div>
    );
  }

  if (!property) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Back Button */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center text-gray-600 hover:text-gray-900"
          >
            <ArrowLeft className="h-5 w-5 mr-2" />
            Back to Properties
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Property Details */}
          <div className="lg:col-span-2 space-y-8">
            {/* Property Images */}
            <div className="bg-white rounded-lg shadow-lg overflow-hidden">
              <div className="relative h-96">
                {property.images?.length > 0 ? (
                  <>
                    <img
                      src={property.images[currentImageIndex].url}
                      alt={property.title}
                      className="w-full h-full object-cover"
                    />
                    
                    {/* Navigation Buttons */}
                    <button
                      onClick={prevImage}
                      className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-black/50 text-white p-2 rounded-full hover:bg-black/70"
                    >
                      <ChevronLeft size={24} />
                    </button>
                    <button
                      onClick={nextImage}
                      className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-black/50 text-white p-2 rounded-full hover:bg-black/70"
                    >
                      <ChevronRight size={24} />
                    </button>
                    
                    {/* Image Counter */}
                    <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-black/70 text-white px-3 py-1 rounded-full text-sm">
                      {currentImageIndex + 1} / {property.images.length}
                    </div>
                    
                    {/* Badges */}
                    <div className="absolute top-4 left-4 flex space-x-2">
                      {property.featured && (
                        <span className="bg-primary-600 text-white px-3 py-1 rounded-full text-sm font-medium">
                          Featured
                        </span>
                      )}
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                        property.status === 'approved' ? 'bg-green-100 text-green-800' :
                        property.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                        property.status === 'sold' ? 'bg-red-100 text-red-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {property.status}
                      </span>
                    </div>
                  </>
                ) : (
                  <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                    <Home className="h-24 w-24 text-gray-400" />
                  </div>
                )}
              </div>
              
              {/* Thumbnails */}
              {property.images?.length > 1 && (
                <div className="p-4 bg-gray-50">
                  <div className="flex space-x-2 overflow-x-auto">
                    {property.images.map((image, index) => (
                      <button
                        key={index}
                        onClick={() => setCurrentImageIndex(index)}
                        className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 ${
                          currentImageIndex === index
                            ? 'border-primary-500'
                            : 'border-transparent'
                        }`}
                      >
                        <img
                          src={image.url}
                          alt={`Thumbnail ${index + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Property Header */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <div className="flex flex-col md:flex-row md:items-start justify-between mb-6">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900 mb-2">
                    {property.title}
                  </h1>
                  <div className="flex items-center text-gray-600 mb-4">
                    <MapPin className="h-5 w-5 mr-2" />
                    <span>{property.location?.address}, {property.location?.city}, {property.location?.country}</span>
                  </div>
                  
                  <div className="flex flex-wrap gap-2 mb-4">
                    <span className="px-3 py-1 bg-gray-100 text-gray-800 rounded-full text-sm">
                      {property.type.charAt(0).toUpperCase() + property.type.slice(1)}
                    </span>
                    <span className="px-3 py-1 bg-gray-100 text-gray-800 rounded-full text-sm">
                      For {property.category}
                    </span>
                    {property.aiOptimized && (
                      <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                        AI Optimized
                      </span>
                    )}
                  </div>
                </div>
                
                <div className="mt-4 md:mt-0">
                  <div className="text-3xl font-bold text-primary-600 mb-2">
                    {new Intl.NumberFormat('en-US', {
                      style: 'currency',
                      currency: property.currency || 'KES'
                    }).format(property.price)}
                    {property.category === 'rent' && <span className="text-lg text-gray-600">/month</span>}
                  </div>
                  <div className="text-sm text-gray-500">
                    {property.views?.toLocaleString()} views
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-3 mb-6">
                <button
                  onClick={handleSaveProperty}
                  className={`flex items-center px-4 py-2 rounded-lg transition ${
                    isSaved
                      ? 'bg-red-50 text-red-600 border border-red-200'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  <Heart className={`h-5 w-5 mr-2 ${isSaved ? 'fill-current' : ''}`} />
                  {isSaved ? 'Saved' : 'Save'}
                </button>
                
                <button
                  onClick={handleShare}
                  className="flex items-center px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition"
                >
                  <Share2 className="h-5 w-5 mr-2" />
                  Share
                </button>
                
                <button
                  onClick={handleContact}
                  className="flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition"
                >
                  <MessageSquare className="h-5 w-5 mr-2" />
                  Contact {property.owner?.role === 'agent' ? 'Agent' : 'Owner'}
                </button>
                
                <button
                  onClick={handleReport}
                  className="flex items-center px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition"
                >
                  <Flag className="h-5 w-5 mr-2" />
                  Report
                </button>
              </div>

              {/* Description */}
              <div className="mb-8">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Description</h2>
                <div className="prose max-w-none text-gray-700">
                  {property.description?.split('\n').map((paragraph, index) => (
                    <p key={index} className="mb-4">{paragraph}</p>
                  ))}
                </div>
                
                {property.aiOptimized && (
                  <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                    <div className="flex items-center">
                      <Shield className="h-5 w-5 text-blue-600 mr-2" />
                      <span className="text-sm text-blue-700">
                        This description has been AI-optimized for better visibility and engagement
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Specifications */}
              <div className="mb-8">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Specifications</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {property.specifications?.bedrooms !== undefined && (
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <div className="flex items-center mb-2">
                        <Bed className="h-5 w-5 text-gray-500 mr-2" />
                        <span className="font-medium">Bedrooms</span>
                      </div>
                      <div className="text-2xl font-bold text-gray-900">
                        {property.specifications.bedrooms}
                      </div>
                    </div>
                  )}
                  
                  {property.specifications?.bathrooms !== undefined && (
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <div className="flex items-center mb-2">
                        <Bath className="h-5 w-5 text-gray-500 mr-2" />
                        <span className="font-medium">Bathrooms</span>
                      </div>
                      <div className="text-2xl font-bold text-gray-900">
                        {property.specifications.bathrooms}
                      </div>
                    </div>
                  )}
                  
                  {property.specifications?.squareFeet && (
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <div className="flex items-center mb-2">
                        <Square className="h-5 w-5 text-gray-500 mr-2" />
                        <span className="font-medium">Square Feet</span>
                      </div>
                      <div className="text-2xl font-bold text-gray-900">
                        {property.specifications.squareFeet.toLocaleString()}
                      </div>
                    </div>
                  )}
                  
                  {property.specifications?.yearBuilt && (
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <div className="flex items-center mb-2">
                        <Calendar className="h-5 w-5 text-gray-500 mr-2" />
                        <span className="font-medium">Year Built</span>
                      </div>
                      <div className="text-2xl font-bold text-gray-900">
                        {property.specifications.yearBuilt}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Amenities */}
              {property.amenities?.length > 0 && (
                <div className="mb-8">
                  <h2 className="text-xl font-semibold text-gray-900 mb-4">Amenities</h2>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                    {property.amenities.map((amenity, index) => (
                      <div
                        key={index}
                        className="flex items-center p-3 bg-gray-50 rounded-lg"
                      >
                        {getAmenityIcon(amenity)}
                        <span className="ml-3 text-gray-700">
                          {amenity.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Location Map */}
              <div className="mb-8">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Location</h2>
                <div className="h-96 rounded-lg overflow-hidden">
                  <PropertyMap
                    properties={[property]}
                    center={[
                      property.location?.coordinates?.[1] || -1.286389,
                      property.location?.coordinates?.[0] || 36.817223
                    ]}
                    zoom={15}
                  />
                </div>
                <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <h3 className="font-medium text-gray-900 mb-2">Address</h3>
                      <p className="text-gray-600">{property.location?.address}</p>
                      <p className="text-gray-600">
                        {property.location?.city}, {property.location?.country}
                      </p>
                    </div>
                    {property.location?.neighborhood && (
                      <div>
                        <h3 className="font-medium text-gray-900 mb-2">Neighborhood</h3>
                        <p className="text-gray-600">{property.location.neighborhood}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Sidebar */}
          <div className="space-y-6">
            {/* Owner/Agent Card */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                {property.owner?.role === 'agent' ? 'Agent' : 'Owner'}
              </h2>
              
              <div className="flex items-center mb-4">
                <img
                  src={property.owner?.profileImage || '/default-avatar.png'}
                  alt={property.owner?.name}
                  className="h-16 w-16 rounded-full"
                />
                <div className="ml-4">
                  <h3 className="font-bold text-gray-900">{property.owner?.name}</h3>
                  <div className="flex items-center mt-1">
                    {property.owner?.verified && (
                      <CheckCircle className="h-4 w-4 text-green-500 mr-1" />
                    )}
                    <span className="text-sm text-gray-600">
                      {property.owner?.verified ? 'Verified' : 'Not Verified'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Agent Details */}
              {property.agent && (
                <div className="mb-4 p-4 bg-blue-50 rounded-lg">
                  <div className="flex items-center mb-2">
                    <User className="h-5 w-5 text-blue-600 mr-2" />
                    <span className="font-medium text-blue-900">Agency</span>
                  </div>
                  <p className="text-blue-800">{property.agent.agencyName}</p>
                  {property.agent.rating && (
                    <div className="flex items-center mt-2">
                      <div className="flex items-center">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`h-4 w-4 ${
                              i < Math.floor(property.agent.rating)
                                ? 'text-yellow-400 fill-current'
                                : 'text-gray-300'
                            }`}
                          />
                        ))}
                      </div>
                      <span className="ml-2 text-sm text-blue-700">
                        {property.agent.rating.toFixed(1)} ({property.agent.totalReviews || 0} reviews)
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* Contact Info */}
              <div className="space-y-3">
                {property.owner?.phone && (
                  <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                    <Phone className="h-5 w-5 text-gray-500 mr-3" />
                    <div>
                      <div className="font-medium text-gray-900">Phone</div>
                      <div className="text-gray-600">{property.owner.phone}</div>
                    </div>
                  </div>
                )}
                
                {property.owner?.email && (
                  <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                    <Mail className="h-5 w-5 text-gray-500 mr-3" />
                    <div>
                      <div className="font-medium text-gray-900">Email</div>
                      <div className="text-gray-600">{property.owner.email}</div>
                    </div>
                  </div>
                )}
              </div>

              {/* Contact Form */}
              {showContactForm && (
                <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                  <h3 className="font-medium text-gray-900 mb-3">Send Message</h3>
                  <textarea
                    value={contactMessage}
                    onChange={(e) => setContactMessage(e.target.value)}
                    placeholder={`I'm interested in ${property.title}...`}
                    rows="4"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent mb-3"
                  />
                  <div className="flex space-x-3">
                    <button
                      onClick={() => setShowContactForm(false)}
                      className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => contactMutation.mutate()}
                      disabled={!contactMessage.trim() || contactMutation.isLoading}
                      className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50"
                    >
                      {contactMutation.isLoading ? 'Sending...' : 'Send'}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Property Stats */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Property Stats</h2>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <div className="flex items-center">
                    <Eye className="h-5 w-5 text-gray-500 mr-2" />
                    <span className="text-gray-700">Total Views</span>
                  </div>
                  <span className="font-bold text-gray-900">
                    {property.views?.toLocaleString() || 0}
                  </span>
                </div>
                
                <div className="flex justify-between items-center">
                  <div className="flex items-center">
                    <MessageSquare className="h-5 w-5 text-gray-500 mr-2" />
                    <span className="text-gray-700">Contacts Made</span>
                  </div>
                  <span className="font-bold text-gray-900">
                    {property.contacts?.toLocaleString() || 0}
                  </span>
                </div>
                
                <div className="flex justify-between items-center">
                  <div className="flex items-center">
                    <Calendar className="h-5 w-5 text-gray-500 mr-2" />
                    <span className="text-gray-700">Listed On</span>
                  </div>
                  <span className="font-medium text-gray-900">
                    {new Date(property.createdAt).toLocaleDateString()}
                  </span>
                </div>
                
                <div className="flex justify-between items-center">
                  <div className="flex items-center">
                    <Clock className="h-5 w-5 text-gray-500 mr-2" />
                    <span className="text-gray-700">Last Updated</span>
                  </div>
                  <span className="font-medium text-gray-900">
                    {new Date(property.updatedAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>

            {/* Print/Download */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Tools</h2>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => window.print()}
                  className="flex flex-col items-center justify-center p-4 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  <Printer className="h-6 w-6 text-gray-600 mb-2" />
                  <span className="text-sm font-medium">Print</span>
                </button>
                
                <button
                  onClick={() => {
                    // Generate PDF download
                    alert('PDF download functionality would be implemented here');
                  }}
                  className="flex flex-col items-center justify-center p-4 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  <Download className="h-6 w-6 text-gray-600 mb-2" />
                  <span className="text-sm font-medium">Download PDF</span>
                </button>
              </div>
            </div>

            {/* Safety Tips */}
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
              <div className="flex items-start mb-3">
                <Shield className="h-6 w-6 text-yellow-600 mr-3 flex-shrink-0" />
                <div>
                  <h3 className="font-semibold text-yellow-900">Safety Tips</h3>
                  <ul className="mt-2 space-y-2 text-sm text-yellow-800">
                    <li>• Never wire money without seeing the property</li>
                    <li>• Meet in public places for property viewings</li>
                    <li>• Verify the identity of the owner/agent</li>
                    <li>• Use our secure messaging system</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Similar Properties */}
        {similarProperties.length > 0 && (
          <div className="mt-12">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Similar Properties</h2>
              <Link
                to="/properties"
                className="text-primary-600 hover:text-primary-700 font-medium"
              >
                View All →
              </Link>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {similarProperties.slice(0, 3).map((similar) => (
                <Link
                  key={similar._id}
                  to={`/properties/${similar._id}`}
                  className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow"
                >
                  <div className="h-48 overflow-hidden">
                    <img
                      src={similar.images?.[0]?.url || '/property-placeholder.jpg'}
                      alt={similar.title}
                      className="w-full h-full object-cover hover:scale-105 transition-transform"
                    />
                  </div>
                  <div className="p-4">
                    <h3 className="font-semibold text-gray-900 truncate">
                      {similar.title}
                    </h3>
                    <div className="flex items-center text-gray-600 text-sm mt-1">
                      <MapPin className="h-4 w-4 mr-1" />
                      <span className="truncate">{similar.location?.city}</span>
                    </div>
                    <div className="mt-3 flex items-center justify-between">
                      <span className="font-bold text-primary-600">
                        {new Intl.NumberFormat('en-US', {
                          style: 'currency',
                          currency: similar.currency || 'KES'
                        }).format(similar.price)}
                      </span>
                      <span className="text-sm text-gray-500">
                        {similar.type}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PropertyDetail;