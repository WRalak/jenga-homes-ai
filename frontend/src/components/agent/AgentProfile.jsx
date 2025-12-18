import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from 'react-query';
import axios from 'axios';
import {
  Star,
  MapPin,
  Briefcase,
  Phone,
  Mail,
  Globe,
  Calendar,
  Award,
  Users,
  TrendingUp,
  Home,
  MessageSquare,
  Share2,
  Heart,
  CheckCircle,
  Clock,
  Building,
  Languages,
  Shield,
  ArrowLeft,
  X,
  ThumbsUp,
  AlertCircle,
  BarChart3,
  Eye,
  DollarSign,
  Filter,
  Settings,
  Download,
  ChevronRight,
  MoreVertical,
  Target,
  Bell,
  Upload,
  FileText,
  UserCheck,
  CreditCard,
  AlertTriangle,
  Send
} from 'lucide-react';
import PropertyCard from '../property/PropertyCard';
import ContactForm from '../forms/ContactForm';

const AgentProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('properties');
  const [showContactForm, setShowContactForm] = useState(false);
  const [favorite, setFavorite] = useState(false);
  const [timeRange, setTimeRange] = useState('month');
  const [selectedDocumentType, setSelectedDocumentType] = useState('');

  // Fetch agent data
  const { data: agentData, isLoading, error, refetch: refetchAgent } = useQuery(
    ['agent', id],
    async () => {
      const res = await axios.get(`/api/agents/${id}`);
      return res.data.data;
    }
  );

  // Fetch agent properties
  const { data: propertiesData } = useQuery(
    ['agentProperties', id],
    async () => {
      const res = await axios.get(`/api/agents/${id}/properties?limit=6`);
      return res.data;
    }
  );

  // Fetch agent reviews
  const { data: reviewsData } = useQuery(
    ['agentReviews', id],
    async () => {
      const res = await axios.get(`/api/agents/${id}/reviews?limit=5`);
      return res.data;
    }
  );

  // Fetch dashboard data
  const { data: dashboardData } = useQuery(
    ['agentDashboard', id, timeRange],
    async () => {
      const res = await axios.get(`/api/agents/${id}/dashboard?range=${timeRange}`);
      return res.data;
    }
  );

  // Fetch verification data
  const { data: verificationData } = useQuery(
    ['agentVerification', id],
    async () => {
      const res = await axios.get(`/api/agents/${id}/verification`);
      return res.data;
    }
  );

  // Fetch recent activities
  const { data: activitiesData } = useQuery(
    ['agentActivities', id],
    async () => {
      const res = await axios.get(`/api/agents/${id}/activities?limit=5`);
      return res.data;
    }
  );

  // Mutation for sending contact message
  const contactMutation = useMutation(
    (messageData) => axios.post(`/api/agents/${id}/contact`, messageData),
    {
      onSuccess: () => {
        alert('Message sent successfully!');
        setShowContactForm(false);
      },
      onError: (error) => {
        alert('Failed to send message. Please try again.');
        console.error('Contact error:', error);
      }
    }
  );

  // Mutation for adding/removing from favorites
  const favoriteMutation = useMutation(
    () => axios.post(`/api/agents/${id}/favorite`, { favorite: !favorite }),
    {
      onSuccess: () => {
        setFavorite(!favorite);
      }
    }
  );

  // Upload document mutation
  const uploadMutation = useMutation(
    (formData) => axios.post(`/api/agents/${id}/documents`, formData),
    {
      onSuccess: () => {
        alert('Document uploaded successfully!');
        setSelectedDocumentType('');
      },
      onError: (error) => {
        alert('Failed to upload document. Please try again.');
        console.error('Upload error:', error);
      }
    }
  );

  const formatExperience = (years) => {
    if (years < 1) return 'Less than 1 year';
    if (years === 1) return '1 year';
    return `${years} years`;
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatActivityTime = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) return `${diffMins} minutes ago`;
    if (diffHours < 24) return `${diffHours} hours ago`;
    return `${diffDays} days ago`;
  };

  const getDocumentStatus = (status) => {
    switch (status) {
      case 'verified':
        return { color: 'green', icon: CheckCircle, text: 'Verified' };
      case 'pending':
        return { color: 'yellow', icon: Clock, text: 'Pending Review' };
      case 'rejected':
        return { color: 'red', icon: X, text: 'Rejected' };
      default:
        return { color: 'gray', icon: AlertCircle, text: 'Not Submitted' };
    }
  };

  const getVerificationScore = () => {
    if (!verificationData) return 0;
    
    const totalDocuments = verificationData.documents?.length || 0;
    const verifiedDocuments = verificationData.documents?.filter(d => d.status === 'verified').length || 0;
    
    return totalDocuments > 0 ? Math.round((verifiedDocuments / totalDocuments) * 100) : 0;
  };

  const handleShareProfile = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${agentData?.user?.name} - Real Estate Agent`,
          text: `Check out ${agentData?.user?.name}'s profile on Jenga Homes`,
          url: window.location.href,
        });
      } catch (err) {
        console.log('Share cancelled:', err);
      }
    } else {
      try {
        await navigator.clipboard.writeText(window.location.href);
        alert('Profile link copied to clipboard!');
      } catch (err) {
        alert('Failed to copy link. Please try again.');
      }
    }
  };

  const handleSendMessage = (messageData) => {
    contactMutation.mutate(messageData);
  };

  const handleToggleFavorite = () => {
    favoriteMutation.mutate();
  };

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (!file || !selectedDocumentType) return;

    const formData = new FormData();
    formData.append('document', file);
    formData.append('type', selectedDocumentType);
    formData.append('uploadedAt', new Date().toISOString());

    uploadMutation.mutate(formData);
  };

  const verificationSteps = [
    {
      id: 1,
      title: 'Identity Verification',
      description: 'Upload government-issued ID',
      icon: UserCheck,
      required: true,
      documents: ['national_id', 'passport', 'drivers_license']
    },
    {
      id: 2,
      title: 'Business License',
      description: 'Valid real estate license',
      icon: Building,
      required: true,
      documents: ['real_estate_license', 'business_registration']
    },
    {
      id: 3,
      title: 'Proof of Address',
      description: 'Utility bill or bank statement',
      icon: CreditCard,
      required: true,
      documents: ['utility_bill', 'bank_statement']
    }
  ];

  // Performance data for charts
  const performanceData = [
    { month: 'Jan', views: 1200, leads: 45, conversions: 12 },
    { month: 'Feb', views: 1800, leads: 62, conversions: 18 },
    { month: 'Mar', views: 2200, leads: 78, conversions: 24 },
    { month: 'Apr', views: 1900, leads: 71, conversions: 21 },
    { month: 'May', views: 2400, leads: 89, conversions: 28 },
    { month: 'Jun', views: 2600, leads: 95, conversions: 32 }
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 mb-4">⚠️</div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">Agent Not Found</h3>
          <p className="text-gray-600 mb-6">The agent profile you're looking for doesn't exist.</p>
          <Link
            to="/agents"
            className="inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Agents
          </Link>
        </div>
      </div>
    );
  }

  const agent = agentData;
  const user = agent.user || {};

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Back Navigation */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <Link
            to="/agents"
            className="inline-flex items-center text-gray-600 hover:text-gray-900"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Agents
          </Link>
        </div>
      </div>

      {/* Hero Section */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center space-x-6">
              <div className="relative">
                <img
                  src={user.profileImage || '/default-agent.png'}
                  alt={user.name}
                  className="h-32 w-32 rounded-full object-cover border-4 border-white shadow-xl"
                />
                {agent.verified && (
                  <div className="absolute bottom-0 right-0 bg-green-500 text-white p-2 rounded-full">
                    <Shield size={16} />
                  </div>
                )}
              </div>
              
              <div>
                <h1 className="text-3xl font-bold">{user.name}</h1>
                <p className="text-xl opacity-90 mt-1">{agent.agencyName}</p>
                
                <div className="flex items-center mt-4 space-x-4">
                  <div className="flex items-center">
                    <Star className="h-5 w-5 text-yellow-300 fill-yellow-300" />
                    <span className="ml-2 text-lg font-bold">
                      {agent.rating?.toFixed(1) || '0.0'}
                    </span>
                    <span className="ml-1 opacity-80">
                      ({agent.totalReviews || 0} reviews)
                    </span>
                  </div>
                  
                  {agent.profilePage?.experience > 0 && (
                    <div className="flex items-center">
                      <Briefcase className="h-5 w-5 mr-2" />
                      <span>{formatExperience(agent.profilePage.experience)} experience</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-6 lg:mt-0 flex space-x-3">
              <button
                onClick={() => setShowContactForm(true)}
                className="flex items-center px-6 py-3 bg-white text-primary-600 font-medium rounded-lg hover:bg-gray-100 transition"
              >
                <MessageSquare className="h-5 w-5 mr-2" />
                Contact Agent
              </button>
              <button
                onClick={handleShareProfile}
                className="flex items-center px-6 py-3 border border-white text-white font-medium rounded-lg hover:bg-white/10 transition"
              >
                <Share2 className="h-5 w-5 mr-2" />
                Share
              </button>
              <button 
                onClick={handleToggleFavorite}
                className={`flex items-center px-4 py-3 border font-medium rounded-lg transition ${
                  favorite 
                    ? 'border-red-500 text-red-500 hover:bg-red-50' 
                    : 'border-white text-white hover:bg-white/10'
                }`}
              >
                <Heart className={`h-5 w-5 ${favorite ? 'fill-red-500' : ''}`} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Agent Info */}
          <div className="lg:col-span-2 space-y-8">
            {/* Tabs */}
            <div className="bg-white rounded-lg shadow">
              <div className="border-b">
                <nav className="flex space-x-8 px-6">
                  <button
                    onClick={() => setActiveTab('properties')}
                    className={`py-4 border-b-2 font-medium text-sm ${
                      activeTab === 'properties'
                        ? 'border-primary-500 text-primary-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <Home className="inline h-4 w-4 mr-2" />
                    Properties ({propertiesData?.total || 0})
                  </button>
                  <button
                    onClick={() => setActiveTab('reviews')}
                    className={`py-4 border-b-2 font-medium text-sm ${
                      activeTab === 'reviews'
                        ? 'border-primary-500 text-primary-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <Star className="inline h-4 w-4 mr-2" />
                    Reviews ({reviewsData?.total || 0})
                  </button>
                  <button
                    onClick={() => setActiveTab('about')}
                    className={`py-4 border-b-2 font-medium text-sm ${
                      activeTab === 'about'
                        ? 'border-primary-500 text-primary-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <Users className="inline h-4 w-4 mr-2" />
                    About
                  </button>
                  <button
                    onClick={() => setActiveTab('dashboard')}
                    className={`py-4 border-b-2 font-medium text-sm ${
                      activeTab === 'dashboard'
                        ? 'border-primary-500 text-primary-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <BarChart3 className="inline h-4 w-4 mr-2" />
                    Dashboard
                  </button>
                  <button
                    onClick={() => setActiveTab('verification')}
                    className={`py-4 border-b-2 font-medium text-sm ${
                      activeTab === 'verification'
                        ? 'border-primary-500 text-primary-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <Shield className="inline h-4 w-4 mr-2" />
                    Verification
                  </button>
                </nav>
              </div>

              {/* Properties Tab */}
              {activeTab === 'properties' && (
                <div className="p-6">
                  {propertiesData?.data && propertiesData.data.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {propertiesData.data.map((property) => (
                        <PropertyCard key={property._id} property={property} />
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <Home className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">No Properties Listed</h3>
                      <p className="text-gray-600">This agent hasn't listed any properties yet.</p>
                    </div>
                  )}
                  
                  {propertiesData?.total > 6 && (
                    <div className="mt-6 text-center">
                      <Link
                        to={`/agents/${id}/properties`}
                        className="inline-flex items-center px-6 py-3 border border-primary-600 text-primary-600 font-medium rounded-lg hover:bg-primary-50 transition"
                      >
                        View All Properties
                      </Link>
                    </div>
                  )}
                </div>
              )}

              {/* Reviews Tab */}
              {activeTab === 'reviews' && (
                <div className="p-6">
                  {/* Rating Summary */}
                  <div className="mb-8">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">Customer Reviews</h3>
                        <p className="text-gray-600">Based on {reviewsData?.total || 0} reviews</p>
                      </div>
                      <div className="text-center">
                        <div className="text-4xl font-bold text-gray-900">
                          {agent.rating?.toFixed(1) || '0.0'}
                        </div>
                        <div className="flex items-center justify-center mt-1">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              size={20}
                              className={`${
                                i < Math.floor(agent.rating || 0)
                                  ? 'text-yellow-500 fill-yellow-500'
                                  : 'text-gray-300'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Rating Distribution */}
                    <div className="mt-6 space-y-3">
                      {[5, 4, 3, 2, 1].map((stars) => {
                        const count = reviewsData?.stats?.ratingDistribution?.filter(r => r === stars).length || 0;
                        const percentage = reviewsData?.total ? (count / reviewsData.total) * 100 : 0;
                        
                        return (
                          <div key={stars} className="flex items-center">
                            <div className="w-16 text-sm text-gray-600">
                              {stars} star{stars !== 1 ? 's' : ''}
                            </div>
                            <div className="flex-1 mx-4">
                              <div className="w-full bg-gray-200 rounded-full h-2">
                                <div
                                  className="bg-yellow-500 h-2 rounded-full"
                                  style={{ width: `${percentage}%` }}
                                ></div>
                              </div>
                            </div>
                            <div className="w-12 text-sm text-gray-600 text-right">
                              {count}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Reviews List */}
                  <div className="space-y-6">
                    {reviewsData?.data && reviewsData.data.length > 0 ? (
                      reviewsData.data.map((review) => (
                        <div key={review._id} className="border rounded-lg p-6">
                          <div className="flex justify-between items-start mb-4">
                            <div className="flex items-center">
                              <img
                                src={review.user?.profileImage || '/default-avatar.png'}
                                alt={review.user?.name}
                                className="h-10 w-10 rounded-full"
                              />
                              <div className="ml-3">
                                <h4 className="font-medium text-gray-900">{review.user?.name}</h4>
                                <div className="flex items-center mt-1">
                                  <div className="flex">
                                    {[...Array(5)].map((_, i) => (
                                      <Star
                                        key={i}
                                        size={14}
                                        className={`${
                                          i < review.rating
                                            ? 'text-yellow-500 fill-yellow-500'
                                            : 'text-gray-300'
                                        }`}
                                      />
                                    ))}
                                  </div>
                                  <span className="ml-2 text-sm text-gray-500">
                                    {formatDate(review.createdAt)}
                                  </span>
                                </div>
                              </div>
                            </div>
                            
                            {review.verifiedPurchase && (
                              <span className="flex items-center text-sm text-green-600">
                                <CheckCircle className="h-4 w-4 mr-1" />
                                Verified Purchase
                              </span>
                            )}
                          </div>
                          
                          <p className="text-gray-700 mb-4">{review.comment}</p>
                          
                          {review.categories && review.categories.length > 0 && (
                            <div className="flex flex-wrap gap-2 mb-4">
                              {review.categories.map((cat, idx) => (
                                <span
                                  key={idx}
                                  className="px-3 py-1 bg-gray-100 text-gray-700 text-xs rounded-full"
                                >
                                  {cat}
                                </span>
                              ))}
                            </div>
                          )}
                          
                          <div className="flex items-center justify-between text-sm text-gray-500">
                            <div className="flex items-center space-x-4">
                              <button className="flex items-center hover:text-gray-700">
                                <ThumbsUp className="h-4 w-4 mr-1" />
                                Helpful ({review.helpful || 0})
                              </button>
                              <button className="hover:text-gray-700">
                                Report
                              </button>
                            </div>
                            
                            {review.response && (
                              <button className="text-primary-600 hover:text-primary-700">
                                View Response
                              </button>
                            )}
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-12">
                        <Star className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-gray-900 mb-2">No Reviews Yet</h3>
                        <p className="text-gray-600">Be the first to review this agent.</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* About Tab */}
              {activeTab === 'about' && (
                <div className="p-6">
                  {/* Bio */}
                  {agent.profilePage?.bio && (
                    <div className="mb-8">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">About Me</h3>
                      <p className="text-gray-700 whitespace-pre-line">{agent.profilePage.bio}</p>
                    </div>
                  )}

                  {/* Specializations */}
                  {agent.profilePage?.specializations && (
                    <div className="mb-8">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Specializations</h3>
                      <div className="flex flex-wrap gap-3">
                        {agent.profilePage.specializations.map((spec, index) => (
                          <span
                            key={index}
                            className="px-4 py-2 bg-primary-50 text-primary-700 font-medium rounded-lg"
                          >
                            {spec}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Languages */}
                  {agent.profilePage?.languages && agent.profilePage.languages.length > 0 && (
                    <div className="mb-8">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">
                        <Languages className="inline h-5 w-5 mr-2" />
                        Languages Spoken
                      </h3>
                      <div className="flex flex-wrap gap-3">
                        {agent.profilePage.languages.map((lang, index) => (
                          <span
                            key={index}
                            className="px-4 py-2 bg-gray-100 text-gray-700 font-medium rounded-lg"
                          >
                            {lang}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Working Hours */}
                  {agent.profilePage?.workingHours && (
                    <div className="mb-8">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">
                        <Clock className="inline h-5 w-5 mr-2" />
                        Working Hours
                      </h3>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {Object.entries(agent.profilePage.workingHours).map(([day, hours]) => (
                          <div key={day} className="bg-gray-50 rounded-lg p-4">
                            <div className="font-medium text-gray-900 capitalize">{day}</div>
                            <div className="text-sm text-gray-600 mt-1">{hours || 'Closed'}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Awards & Certifications */}
                  {agent.awards && agent.awards.length > 0 && (
                    <div className="mb-8">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">
                        <Award className="inline h-5 w-5 mr-2" />
                        Awards & Certifications
                      </h3>
                      <div className="space-y-4">
                        {agent.awards.map((award, index) => (
                          <div key={index} className="flex items-start">
                            <Award className="h-5 w-5 text-yellow-500 mt-0.5 mr-3" />
                            <div>
                              <div className="font-medium text-gray-900">{award.title}</div>
                              <div className="text-sm text-gray-600">
                                {award.issuer} • {award.year}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Dashboard Tab */}
              {activeTab === 'dashboard' && (
                <div className="p-6">
                  <div className="space-y-6">
                    {/* Dashboard Header */}
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">Agent Dashboard</h3>
                        <p className="text-gray-600 mt-2">
                          Performance overview and analytics
                        </p>
                      </div>
                      
                      <div className="flex items-center space-x-3 mt-4 md:mt-0">
                        <select
                          value={timeRange}
                          onChange={(e) => setTimeRange(e.target.value)}
                          className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                        >
                          <option value="week">Last 7 days</option>
                          <option value="month">Last 30 days</option>
                          <option value="quarter">Last 3 months</option>
                          <option value="year">Last year</option>
                        </select>
                        
                        <button className="flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700">
                          <Download className="h-5 w-5 mr-2" />
                          Export
                        </button>
                      </div>
                    </div>

                    {/* Metrics Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                      <div className="bg-white border rounded-lg p-6">
                        <div className="flex items-center justify-between">
                          <div className="p-3 bg-blue-100 rounded-lg">
                            <Home className="h-6 w-6 text-blue-600" />
                          </div>
                          <div className="flex items-center text-green-600">
                            <TrendingUp className="h-4 w-4 mr-1" />
                            <span className="text-sm font-medium">+12%</span>
                          </div>
                        </div>
                        <div className="mt-4">
                          <div className="text-2xl font-bold text-gray-900">
                            {agent.stats?.totalProperties || 0}
                          </div>
                          <div className="text-sm text-gray-600 mt-1">Properties Listed</div>
                        </div>
                      </div>
                      
                      <div className="bg-white border rounded-lg p-6">
                        <div className="flex items-center justify-between">
                          <div className="p-3 bg-green-100 rounded-lg">
                            <Eye className="h-6 w-6 text-green-600" />
                          </div>
                          <div className="flex items-center text-green-600">
                            <TrendingUp className="h-4 w-4 mr-1" />
                            <span className="text-sm font-medium">+24%</span>
                          </div>
                        </div>
                        <div className="mt-4">
                          <div className="text-2xl font-bold text-gray-900">
                            {(agent.stats?.totalViews || 0).toLocaleString()}
                          </div>
                          <div className="text-sm text-gray-600 mt-1">Total Views</div>
                        </div>
                      </div>
                      
                      <div className="bg-white border rounded-lg p-6">
                        <div className="flex items-center justify-between">
                          <div className="p-3 bg-purple-100 rounded-lg">
                            <Users className="h-6 w-6 text-purple-600" />
                          </div>
                          <div className="flex items-center text-green-600">
                            <TrendingUp className="h-4 w-4 mr-1" />
                            <span className="text-sm font-medium">+8%</span>
                          </div>
                        </div>
                        <div className="mt-4">
                          <div className="text-2xl font-bold text-gray-900">
                            {agent.stats?.newLeads || 0}
                          </div>
                          <div className="text-sm text-gray-600 mt-1">New Leads</div>
                        </div>
                      </div>
                      
                      <div className="bg-white border rounded-lg p-6">
                        <div className="flex items-center justify-between">
                          <div className="p-3 bg-yellow-100 rounded-lg">
                            <DollarSign className="h-6 w-6 text-yellow-600" />
                          </div>
                          <div className="flex items-center text-green-600">
                            <TrendingUp className="h-4 w-4 mr-1" />
                            <span className="text-sm font-medium">+18%</span>
                          </div>
                        </div>
                        <div className="mt-4">
                          <div className="text-2xl font-bold text-gray-900">
                            ${(agent.stats?.estimatedRevenue || 0).toLocaleString()}
                          </div>
                          <div className="text-sm text-gray-600 mt-1">Estimated Revenue</div>
                        </div>
                      </div>
                    </div>

                    {/* Performance Chart */}
                    <div className="bg-white border rounded-lg p-6">
                      <div className="flex items-center justify-between mb-6">
                        <h3 className="text-lg font-semibold text-gray-900">Performance Overview</h3>
                      </div>
                      
                      <div className="space-y-6">
                        {performanceData.map((item) => (
                          <div key={item.month} className="flex items-center">
                            <div className="w-16 text-sm text-gray-600">{item.month}</div>
                            <div className="flex-1 ml-4">
                              <div className="flex items-center space-x-2">
                                <div 
                                  className="h-8 bg-blue-500 rounded"
                                  style={{ width: `${(item.views / 3000) * 100}%` }}
                                ></div>
                                <div 
                                  className="h-8 bg-purple-500 rounded"
                                  style={{ width: `${(item.leads / 100) * 100}%` }}
                                ></div>
                                <div 
                                  className="h-8 bg-green-500 rounded"
                                  style={{ width: `${(item.conversions / 40) * 100}%` }}
                                ></div>
                              </div>
                            </div>
                            <div className="w-20 text-right text-sm text-gray-900 font-medium">
                              {item.conversions} deals
                            </div>
                          </div>
                        ))}
                      </div>
                      
                      <div className="flex items-center justify-center mt-6 space-x-4 text-sm text-gray-600">
                        <div className="flex items-center">
                          <div className="w-3 h-3 bg-blue-500 rounded mr-2"></div>
                          <span>Property Views</span>
                        </div>
                        <div className="flex items-center">
                          <div className="w-3 h-3 bg-purple-500 rounded mr-2"></div>
                          <span>Leads</span>
                        </div>
                        <div className="flex items-center">
                          <div className="w-3 h-3 bg-green-500 rounded mr-2"></div>
                          <span>Conversions</span>
                        </div>
                      </div>
                    </div>

                    {/* Recent Activities */}
                    <div className="bg-white border rounded-lg p-6">
                      <div className="flex items-center justify-between mb-6">
                        <h3 className="text-lg font-semibold text-gray-900">Recent Activities</h3>
                        <Link
                          to={`/agents/${id}/activities`}
                          className="text-sm text-primary-600 hover:text-primary-700"
                        >
                          View all
                        </Link>
                      </div>
                      
                      <div className="space-y-4">
                        {activitiesData?.data?.map((activity) => (
                          <div key={activity._id} className="flex items-start pb-4 border-b border-gray-100 last:border-0 last:pb-0">
                            <div className={`p-2 rounded-full ${
                              activity.type === 'property_view' ? 'bg-blue-100' :
                              activity.type === 'lead' ? 'bg-green-100' :
                              activity.type === 'message' ? 'bg-purple-100' :
                              'bg-gray-100'
                            }`}>
                              {activity.type === 'property_view' && <Eye className="h-4 w-4 text-blue-600" />}
                              {activity.type === 'lead' && <Users className="h-4 w-4 text-green-600" />}
                              {activity.type === 'message' && <MessageSquare className="h-4 w-4 text-purple-600" />}
                            </div>
                            
                            <div className="ml-3 flex-1">
                              <p className="text-sm text-gray-900">
                                {activity.message}
                              </p>
                              <div className="flex items-center text-xs text-gray-500 mt-1">
                                <Clock className="h-3 w-3 mr-1" />
                                {formatActivityTime(activity.timestamp)}
                              </div>
                            </div>
                            
                            <button className="text-gray-400 hover:text-gray-600">
                              <MoreVertical className="h-5 w-5" />
                            </button>
                          </div>
                        ))}
                        
                        {(!activitiesData?.data || activitiesData.data.length === 0) && (
                          <div className="text-center py-8 text-gray-500">
                            <Clock className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                            <p>No recent activities</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Verification Tab */}
              {activeTab === 'verification' && (
                <div className="p-6">
                  {/* Verification Header */}
                  <div className="mb-8">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-2xl font-bold text-gray-900">Agent Verification</h3>
                        <p className="text-gray-600 mt-2">
                          Complete your verification to build trust with clients
                        </p>
                      </div>
                      
                      <div className="text-center">
                        <div className="text-3xl font-bold text-primary-600">
                          {getVerificationScore()}%
                        </div>
                        <div className="text-sm text-gray-500">Verification Score</div>
                      </div>
                    </div>
                    
                    {/* Progress Bar */}
                    <div className="mt-6">
                      <div className="flex justify-between text-sm text-gray-600 mb-2">
                        <span>Verification Progress</span>
                        <span>{getVerificationScore()}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-primary-600 h-2 rounded-full transition-all duration-500"
                          style={{ width: `${getVerificationScore()}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>

                  {/* Verification Steps */}
                  <div className="space-y-6">
                    {verificationSteps.map((step) => {
                      const stepDocuments = verificationData?.documents?.filter(d => 
                        step.documents.includes(d.type)
                      ) || [];
                      
                      const isComplete = stepDocuments.some(d => d.status === 'verified');
                      const hasPending = stepDocuments.some(d => d.status === 'pending');
                      
                      return (
                        <div
                          key={step.id}
                          className={`border rounded-lg p-4 ${
                            isComplete ? 'border-green-200 bg-green-50' :
                            hasPending ? 'border-yellow-200 bg-yellow-50' :
                            'border-gray-200'
                          }`}
                        >
                          <div className="flex items-start">
                            <div className={`p-3 rounded-lg ${
                              isComplete ? 'bg-green-100' :
                              hasPending ? 'bg-yellow-100' :
                              'bg-gray-100'
                            }`}>
                              <step.icon className={`h-6 w-6 ${
                                isComplete ? 'text-green-600' :
                                hasPending ? 'text-yellow-600' :
                                'text-gray-600'
                              }`} />
                            </div>
                            
                            <div className="ml-4 flex-1">
                              <div className="flex items-center justify-between">
                                <div>
                                  <h4 className="font-semibold text-gray-900">{step.title}</h4>
                                  <p className="text-sm text-gray-600 mt-1">{step.description}</p>
                                </div>
                                
                                <div className="flex items-center">
                                  {isComplete && (
                                    <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                                      <CheckCircle className="h-4 w-4 mr-1" />
                                      Verified
                                    </span>
                                  )}
                                  {hasPending && !isComplete && (
                                    <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-yellow-100 text-yellow-800">
                                      <Clock className="h-4 w-4 mr-1" />
                                      Pending
                                    </span>
                                  )}
                                </div>
                              </div>
                              
                              {/* Documents List */}
                              {stepDocuments.length > 0 && (
                                <div className="mt-4 space-y-2">
                                  {stepDocuments.map((doc) => {
                                    const statusInfo = getDocumentStatus(doc.status);
                                    const StatusIcon = statusInfo.icon;
                                    
                                    return (
                                      <div key={doc._id} className="flex items-center justify-between bg-white p-3 rounded-lg border">
                                        <div className="flex items-center">
                                          <FileText className="h-5 w-5 text-gray-400 mr-3" />
                                          <div>
                                            <div className="font-medium text-gray-900">
                                              {doc.type.replace('_', ' ').toUpperCase()}
                                            </div>
                                            <div className="text-sm text-gray-500">
                                              Uploaded {new Date(doc.uploadedAt).toLocaleDateString()}
                                            </div>
                                          </div>
                                        </div>
                                        
                                        <div className="flex items-center">
                                          <StatusIcon className={`h-5 w-5 mr-2 text-${statusInfo.color}-500`} />
                                          <span className={`text-sm font-medium text-${statusInfo.color}-600`}>
                                            {statusInfo.text}
                                          </span>
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              )}
                              
                              {/* Upload Section */}
                              <div className="mt-4">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                  Upload {step.title} Document
                                </label>
                                <div className="flex items-center space-x-4">
                                  <select
                                    value={selectedDocumentType}
                                    onChange={(e) => setSelectedDocumentType(e.target.value)}
                                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                                  >
                                    <option value="">Select document type</option>
                                    {step.documents.map((docType) => (
                                      <option key={docType} value={docType}>
                                        {docType.replace('_', ' ').toUpperCase()}
                                      </option>
                                    ))}
                                  </select>
                                  
                                  <label className="cursor-pointer">
                                    <input
                                      type="file"
                                      className="hidden"
                                      accept=".pdf,.jpg,.jpeg,.png"
                                      onChange={handleFileUpload}
                                      disabled={!selectedDocumentType || uploadMutation.isLoading}
                                    />
                                    <div className={`px-4 py-2 rounded-lg flex items-center ${
                                      !selectedDocumentType || uploadMutation.isLoading
                                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                        : 'bg-primary-600 text-white hover:bg-primary-700'
                                    }`}>
                                      <Upload className="h-5 w-5 mr-2" />
                                      {uploadMutation.isLoading ? 'Uploading...' : 'Upload'}
                                    </div>
                                  </label>
                                </div>
                                
                                {uploadMutation.isError && (
                                  <div className="mt-2 flex items-center text-red-600">
                                    <AlertCircle className="h-4 w-4 mr-1" />
                                    <span className="text-sm">Upload failed. Please try again.</span>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Verification Benefits */}
                  <div className="mt-8 pt-8 border-t border-gray-200">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">
                      Benefits of Verification
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="bg-blue-50 p-4 rounded-lg">
                        <Shield className="h-8 w-8 text-blue-600 mb-2" />
                        <h4 className="font-medium text-gray-900">Trust Badge</h4>
                        <p className="text-sm text-gray-600 mt-1">
                          Display verified badge on your profile
                        </p>
                      </div>
                      
                      <div className="bg-green-50 p-4 rounded-lg">
                        <UserCheck className="h-8 w-8 text-green-600 mb-2" />
                        <h4 className="font-medium text-gray-900">Higher Ranking</h4>
                        <p className="text-sm text-gray-600 mt-1">
                          Appear higher in search results
                        </p>
                      </div>
                      
                      <div className="bg-purple-50 p-4 rounded-lg">
                        <Building className="h-8 w-8 text-purple-600 mb-2" />
                        <h4 className="font-medium text-gray-900">More Clients</h4>
                        <p className="text-sm text-gray-600 mt-1">
                          Attract more clients with verified status
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Column - Contact & Stats */}
          <div className="space-y-6">
            {/* Contact Card */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Contact Information</h3>
              
              <div className="space-y-4">
                {user.email && (
                  <div className="flex items-center">
                    <Mail className="h-5 w-5 text-gray-400 mr-3" />
                    <a
                      href={`mailto:${user.email}`}
                      className="text-gray-700 hover:text-primary-600"
                    >
                      {user.email}
                    </a>
                  </div>
                )}
                
                {user.phone && (
                  <div className="flex items-center">
                    <Phone className="h-5 w-5 text-gray-400 mr-3" />
                    <a
                      href={`tel:${user.phone}`}
                      className="text-gray-700 hover:text-primary-600"
                    >
                      {user.phone}
                    </a>
                  </div>
                )}
                
                {agent.profilePage?.officeAddress?.address && (
                  <div className="flex items-start">
                    <MapPin className="h-5 w-5 text-gray-400 mr-3 mt-0.5" />
                    <div>
                      <div className="text-gray-700">{agent.profilePage.officeAddress.address}</div>
                      {agent.profilePage.officeAddress.city && (
                        <div className="text-sm text-gray-500">
                          {agent.profilePage.officeAddress.city}, {agent.profilePage.officeAddress.country}
                        </div>
                      )}
                    </div>
                  </div>
                )}
                
                {user.country && (
                  <div className="flex items-center">
                    <Globe className="h-5 w-5 text-gray-400 mr-3" />
                    <span className="text-gray-700">{user.country}</span>
                  </div>
                )}
                
                <div className="flex items-center">
                  <Calendar className="h-5 w-5 text-gray-400 mr-3" />
                  <span className="text-gray-700">
                    Member since {formatDate(user.createdAt)}
                  </span>
                </div>
              </div>

              {/* Social Links */}
              {agent.profilePage?.contactInfo && (
                <div className="mt-6 pt-6 border-t">
                  <h4 className="text-sm font-medium text-gray-700 mb-3">Connect with me</h4>
                  <div className="flex space-x-3">
                    {agent.profilePage.contactInfo.website && (
                      <a
                        href={agent.profilePage.contactInfo.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition"
                      >
                        🌐
                      </a>
                    )}
                    {agent.profilePage.contactInfo.linkedin && (
                      <a
                        href={agent.profilePage.contactInfo.linkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition"
                      >
                        💼
                      </a>
                    )}
                    {agent.profilePage.contactInfo.facebook && (
                      <a
                        href={agent.profilePage.contactInfo.facebook}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition"
                      >
                        👍
                      </a>
                    )}
                    {agent.profilePage.contactInfo.twitter && (
                      <a
                        href={agent.profilePage.contactInfo.twitter}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition"
                      >
                        🐦
                      </a>
                    )}
                  </div>
                </div>
              )}

              {/* Contact Button */}
              <button
                onClick={() => setShowContactForm(true)}
                className="w-full mt-6 py-3 bg-primary-600 text-white font-medium rounded-lg hover:bg-primary-700 transition"
              >
                <MessageSquare className="inline h-5 w-5 mr-2" />
                Send Message
              </button>
            </div>

            {/* Stats Card */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Agent Statistics</h3>
              
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-sm font-medium text-gray-700">Properties Listed</span>
                    <span className="text-sm font-bold text-gray-900">
                      {agent.stats?.totalProperties || 0}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-primary-600 h-2 rounded-full"
                      style={{ width: '100%' }}
                    ></div>
                  </div>
                </div>
                
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-sm font-medium text-gray-700">Total Views</span>
                    <span className="text-sm font-bold text-gray-900">
                      {(agent.stats?.totalViews || 0).toLocaleString()}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-green-500 h-2 rounded-full"
                      style={{ width: '80%' }}
                    ></div>
                  </div>
                </div>
                
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-sm font-medium text-gray-700">Response Rate</span>
                    <span className="text-sm font-bold text-gray-900">
                      {agent.stats?.responseRate || 0}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-yellow-500 h-2 rounded-full"
                      style={{ width: `${agent.stats?.responseRate || 0}%` }}
                    ></div>
                  </div>
                </div>
                
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-sm font-medium text-gray-700">Conversion Rate</span>
                    <span className="text-sm font-bold text-gray-900">
                      {agent.stats?.conversions || 0}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-purple-500 h-2 rounded-full"
                      style={{ width: `${agent.stats?.conversions || 0}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Verification Badges */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Verification Status</h3>
              
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    {agent.verified ? (
                      <CheckCircle className="h-5 w-5 text-green-500 mr-2" />
                    ) : (
                      <Clock className="h-5 w-5 text-yellow-500 mr-2" />
                    )}
                    <span className="text-gray-700">Agent Verification</span>
                  </div>
                  <span className={`text-sm font-medium ${
                    agent.verified ? 'text-green-600' : 'text-yellow-600'
                  }`}>
                    {agent.verified ? 'Verified' : 'Pending'}
                  </span>
                </div>
                
                {verificationData?.documents && verificationData.documents.length > 0 && (
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <Shield className="h-5 w-5 text-blue-500 mr-2" />
                      <span className="text-gray-700">Documents Verified</span>
                    </div>
                    <span className="text-sm font-medium text-blue-600">
                      {verificationData.documents.filter(d => d.status === 'verified').length}/{verificationData.documents.length}
                    </span>
                  </div>
                )}
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <Building className="h-5 w-5 text-purple-500 mr-2" />
                    <span className="text-gray-700">Agency Registered</span>
                  </div>
                  <span className="text-sm font-medium text-green-600">✓</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Contact Form Modal */}
      {showContactForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-semibold text-gray-900">Contact {user.name}</h3>
                <button
                  onClick={() => setShowContactForm(false)}
                  className="text-gray-400 hover:text-gray-500"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>
              
              <div className="mb-6 p-4 bg-blue-50 rounded-lg">
                <div className="flex items-start">
                  <AlertCircle className="h-5 w-5 text-blue-500 mr-3 mt-0.5" />
                  <div className="text-sm text-blue-700">
                    Your message will be sent directly to {user.name}. Please allow 24-48 hours for a response.
                  </div>
                </div>
              </div>
              
              <ContactForm
                agentId={id}
                agentName={user.name}
                onSubmit={handleSendMessage}
                isLoading={contactMutation.isLoading}
              />
              
              <div className="mt-6 pt-6 border-t">
                <div className="text-sm text-gray-500">
                  <p className="mb-2">For urgent inquiries, please call:</p>
                  {user.phone && (
                    <a
                      href={`tel:${user.phone}`}
                      className="font-medium text-primary-600 hover:text-primary-700"
                    >
                      <Phone className="inline h-4 w-4 mr-1" />
                      {user.phone}
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AgentProfile;  