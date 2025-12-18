import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from 'react-query';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import PropertyCard from '../components/property/PropertyCard';
import {
  Star,
  MapPin,
  Phone,
  Mail,
  Globe,
  Calendar,
  Award,
  CheckCircle,
  MessageSquare,
  Share2,
  Bookmark,
  Filter,
  TrendingUp,
  Users,
  Eye,
  Clock,
  Briefcase,
  GraduationCap,
  Shield,
  Instagram,
  Facebook,
  Twitter,
  Linkedin,
  ExternalLink,
  ArrowLeft,
  MoreVertical
} from 'lucide-react';

const AgentProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('properties');
  const [showContactForm, setShowContactForm] = useState(false);
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    phone: '',
    message: '',
    propertyId: ''
  });
  const [filter, setFilter] = useState('all'); // all, residential, commercial, etc

  // Fetch agent data
  const { data: agentData, isLoading, error } = useQuery(
    ['agent', id],
    async () => {
      const res = await axios.get(`/api/agents/${id}`);
      return res.data.data;
    }
  );

  // Fetch agent's properties
  const { data: propertiesData } = useQuery(
    ['agentProperties', id, filter],
    async () => {
      const params = new URLSearchParams();
      if (filter !== 'all') params.append('type', filter);
      
      const res = await axios.get(`/api/agents/${id}/properties?${params}`);
      return res.data.data;
    }
  );

  // Fetch agent's reviews
  const { data: reviewsData } = useQuery(
    ['agentReviews', id],
    async () => {
      const res = await axios.get(`/api/agents/${id}/reviews`);
      return res.data;
    }
  );

  // Send message mutation
  const sendMessageMutation = useMutation(
    async (messageData) => {
      const res = await axios.post(`/api/agents/${id}/contact`, messageData);
      return res.data;
    },
    {
      onSuccess: () => {
        alert('Message sent successfully!');
        setShowContactForm(false);
        setContactForm({
          name: '',
          email: '',
          phone: '',
          message: '',
          propertyId: ''
        });
      },
      onError: (error) => {
        alert('Failed to send message. Please try again.');
      }
    }
  );

  // Bookmark agent mutation
  const bookmarkMutation = useMutation(
    async () => {
      await axios.post(`/api/agents/${id}/bookmark`);
    }
  );

  // Report agent mutation
  const reportMutation = useMutation(
    async (reason) => {
      await axios.post(`/api/agents/${id}/report`, { reason });
    }
  );

  useEffect(() => {
    if (user) {
      setContactForm(prev => ({
        ...prev,
        name: user.name,
        email: user.email,
        phone: user.phone || ''
      }));
    }
  }, [user]);

  const handleContactSubmit = (e) => {
    e.preventDefault();
    sendMessageMutation.mutate(contactForm);
  };

  const handleBookmark = () => {
    if (!user) {
      navigate('/login');
      return;
    }
    bookmarkMutation.mutate();
  };

  const handleReport = () => {
    const reason = prompt('Please provide a reason for reporting this agent:');
    if (reason) {
      reportMutation.mutate(reason);
    }
  };

  const shareProfile = () => {
    if (navigator.share) {
      navigator.share({
        title: `${agentData?.user?.name} - Real Estate Agent`,
        text: `Check out ${agentData?.user?.name}'s profile on Jenga Homes`,
        url: window.location.href
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert('Profile link copied to clipboard!');
    }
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
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">😕</div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Agent Not Found
          </h1>
          <p className="text-gray-600 mb-6">
            The agent profile you're looking for doesn't exist or has been removed.
          </p>
          <button
            onClick={() => navigate('/agents')}
            className="px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition"
          >
            Browse All Agents
          </button>
        </div>
      </div>
    );
  }

  if (!agentData) return null;

  const agent = agentData;
  const properties = propertiesData || [];
  const reviews = reviewsData?.data || [];
  const stats = agentData.stats || {};

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Back Navigation */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center py-4">
            <button
              onClick={() => navigate(-1)}
              className="flex items-center text-gray-600 hover:text-gray-900"
            >
              <ArrowLeft className="h-5 w-5 mr-2" />
              Back
            </button>
          </div>
        </div>
      </div>

      {/* Hero Section */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex flex-col md:flex-row md:items-center justify-between">
            <div className="flex items-center space-x-6">
              {/* Agent Photo */}
              <div className="relative">
                <img
                  src={agent.user?.profileImage || '/default-avatar.png'}
                  alt={agent.user?.name}
                  className="h-32 w-32 rounded-full border-4 border-white shadow-lg"
                />
                {agent.verified && (
                  <div className="absolute bottom-2 right-2 bg-green-500 text-white p-1 rounded-full">
                    <CheckCircle className="h-5 w-5" />
                  </div>
                )}
              </div>

              {/* Agent Info */}
              <div>
                <div className="flex items-center space-x-4 mb-2">
                  <h1 className="text-3xl font-bold">{agent.user?.name}</h1>
                  <div className="flex items-center">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`h-5 w-5 ${
                          i < Math.floor(agent.rating)
                            ? 'text-yellow-400 fill-current'
                            : 'text-gray-300'
                        }`}
                      />
                    ))}
                    <span className="ml-2 text-lg">
                      {agent.rating?.toFixed(1)} ({reviewsData?.stats?.totalReviews || 0} reviews)
                    </span>
                  </div>
                </div>

                <div className="text-xl opacity-90 mb-4">{agent.agencyName}</div>

                <div className="flex flex-wrap gap-4">
                  <div className="flex items-center">
                    <MapPin className="h-5 w-5 mr-2 opacity-80" />
                    <span>{agent.profilePage?.officeAddress?.city || agent.user?.country}</span>
                  </div>
                  <div className="flex items-center">
                    <Briefcase className="h-5 w-5 mr-2 opacity-80" />
                    <span>{agent.profilePage?.experience || 0}+ years experience</span>
                  </div>
                  <div className="flex items-center">
                    <Shield className="h-5 w-5 mr-2 opacity-80" />
                    <span>{agent.verified ? 'Verified Agent' : 'Unverified'}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-6 md:mt-0 flex flex-wrap gap-3">
              <button
                onClick={() => setShowContactForm(true)}
                className="px-6 py-3 bg-white text-primary-600 font-medium rounded-lg hover:bg-gray-100 transition flex items-center"
              >
                <MessageSquare className="h-5 w-5 mr-2" />
                Contact Agent
              </button>
              <button
                onClick={handleBookmark}
                className="px-6 py-3 border border-white text-white font-medium rounded-lg hover:bg-white/10 transition flex items-center"
              >
                <Bookmark className="h-5 w-5 mr-2" />
                Save Agent
              </button>
              <button
                onClick={shareProfile}
                className="px-6 py-3 border border-white text-white font-medium rounded-lg hover:bg-white/10 transition flex items-center"
              >
                <Share2 className="h-5 w-5 mr-2" />
                Share
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 py-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-gray-900">
                {stats.activeProperties || 0}
              </div>
              <div className="text-sm text-gray-600">Active Properties</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-gray-900">
                {stats.totalViews?.toLocaleString() || 0}
              </div>
              <div className="text-sm text-gray-600">Profile Views</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-gray-900">
                {stats.totalContacts || 0}
              </div>
              <div className="text-sm text-gray-600">Total Contacts</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-gray-900">
                {agent.profilePage?.experience || 0}+
              </div>
              <div className="text-sm text-gray-600">Years Experience</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Left Sidebar */}
          <div className="lg:w-1/3 space-y-6">
            {/* About Section */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">About Me</h2>
              <p className="text-gray-700 mb-6">
                {agent.profilePage?.bio || 'No biography provided.'}
              </p>

              {/* Specializations */}
              {agent.profilePage?.specializations && agent.profilePage.specializations.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-sm font-medium text-gray-700 mb-2">Specializations</h3>
                  <div className="flex flex-wrap gap-2">
                    {agent.profilePage.specializations.map((spec, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 bg-primary-100 text-primary-800 text-sm rounded-full"
                      >
                        {spec}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Languages */}
              {agent.profilePage?.languages && agent.profilePage.languages.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-sm font-medium text-gray-700 mb-2">Languages</h3>
                  <div className="flex flex-wrap gap-2">
                    {agent.profilePage.languages.map((lang, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 bg-gray-100 text-gray-800 text-sm rounded-full"
                      >
                        {lang}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Contact Info */}
              <div>
                <h3 className="text-sm font-medium text-gray-700 mb-3">Contact Information</h3>
                <div className="space-y-3">
                  {agent.user?.phone && (
                    <div className="flex items-center">
                      <Phone className="h-5 w-5 text-gray-400 mr-3" />
                      <span className="text-gray-700">{agent.user.phone}</span>
                    </div>
                  )}
                  {agent.user?.email && (
                    <div className="flex items-center">
                      <Mail className="h-5 w-5 text-gray-400 mr-3" />
                      <span className="text-gray-700">{agent.user.email}</span>
                    </div>
                  )}
                  {agent.profilePage?.officeAddress?.address && (
                    <div className="flex items-center">
                      <MapPin className="h-5 w-5 text-gray-400 mr-3" />
                      <span className="text-gray-700">
                        {agent.profilePage.officeAddress.address}
                      </span>
                    </div>
                  )}
                  {agent.profilePage?.workingHours && (
                    <div className="flex items-center">
                      <Clock className="h-5 w-5 text-gray-400 mr-3" />
                      <span className="text-gray-700">Mon-Fri: 9AM-6PM</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Social Links */}
              {agent.profilePage?.contactInfo && (
                <div className="mt-6">
                  <h3 className="text-sm font-medium text-gray-700 mb-3">Connect</h3>
                  <div className="flex space-x-4">
                    {agent.profilePage.contactInfo.website && (
                      <a
                        href={agent.profilePage.contactInfo.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-gray-400 hover:text-primary-600"
                      >
                        <Globe className="h-5 w-5" />
                      </a>
                    )}
                    {agent.profilePage.contactInfo.facebook && (
                      <a
                        href={agent.profilePage.contactInfo.facebook}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-gray-400 hover:text-blue-600"
                      >
                        <Facebook className="h-5 w-5" />
                      </a>
                    )}
                    {agent.profilePage.contactInfo.twitter && (
                      <a
                        href={agent.profilePage.contactInfo.twitter}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-gray-400 hover:text-blue-400"
                      >
                        <Twitter className="h-5 w-5" />
                      </a>
                    )}
                    {agent.profilePage.contactInfo.linkedin && (
                      <a
                        href={agent.profilePage.contactInfo.linkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-gray-400 hover:text-blue-700"
                      >
                        <Linkedin className="h-5 w-5" />
                      </a>
                    )}
                    {agent.profilePage.contactInfo.instagram && (
                      <a
                        href={agent.profilePage.contactInfo.instagram}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-gray-400 hover:text-pink-600"
                      >
                        <Instagram className="h-5 w-5" />
                      </a>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Awards & Education */}
            {(agent.awards?.length > 0 || agent.education?.length > 0) && (
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Credentials</h2>
                
                {/* Awards */}
                {agent.awards?.length > 0 && (
                  <div className="mb-6">
                    <h3 className="text-sm font-medium text-gray-700 mb-3 flex items-center">
                      <Award className="h-4 w-4 mr-2" />
                      Awards & Recognition
                    </h3>
                    <div className="space-y-3">
                      {agent.awards.slice(0, 3).map((award, index) => (
                        <div key={index} className="border-l-4 border-primary-500 pl-4 py-1">
                          <div className="font-medium text-gray-900">{award.title}</div>
                          <div className="text-sm text-gray-600">
                            {award.issuer} • {award.year}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Education */}
                {agent.education?.length > 0 && (
                  <div>
                    <h3 className="text-sm font-medium text-gray-700 mb-3 flex items-center">
                      <GraduationCap className="h-4 w-4 mr-2" />
                      Education
                    </h3>
                    <div className="space-y-3">
                      {agent.education.slice(0, 3).map((edu, index) => (
                        <div key={index} className="border-l-4 border-green-500 pl-4 py-1">
                          <div className="font-medium text-gray-900">{edu.degree}</div>
                          <div className="text-sm text-gray-600">
                            {edu.institution} • {edu.year}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Membership */}
            {agent.membership?.length > 0 && (
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Professional Membership</h2>
                <div className="space-y-3">
                  {agent.membership.map((member, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <span className="font-medium text-gray-900">{member.organization}</span>
                      <span className="text-sm text-gray-600">Member since {member.since}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Main Content */}
          <div className="lg:w-2/3">
            {/* Tabs */}
            <div className="bg-white rounded-lg shadow mb-6">
              <div className="border-b">
                <nav className="flex -mb-px">
                  {[
                    { id: 'properties', label: 'Properties', count: properties.length },
                    { id: 'reviews', label: 'Reviews', count: reviews.length },
                    { id: 'stats', label: 'Performance' }
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`flex-1 py-4 px-6 text-center font-medium text-sm border-b-2 ${
                        activeTab === tab.id
                          ? 'border-primary-500 text-primary-600'
                          : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                      }`}
                    >
                      {tab.label}
                      {tab.count !== undefined && (
                        <span className={`ml-2 px-2 py-1 text-xs rounded-full ${
                          activeTab === tab.id
                            ? 'bg-primary-100 text-primary-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {tab.count}
                        </span>
                      )}
                    </button>
                  ))}
                </nav>
              </div>
            </div>

            {/* Properties Tab */}
            {activeTab === 'properties' && (
              <div>
                {/* Filters */}
                <div className="mb-6 bg-white rounded-lg shadow p-4">
                  <div className="flex flex-col md:flex-row md:items-center justify-between space-y-4 md:space-y-0">
                    <div className="flex items-center space-x-2">
                      <Filter className="h-5 w-5 text-gray-400" />
                      <span className="text-sm font-medium text-gray-700">Filter by:</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {['all', 'residential', 'commercial', 'land', 'warehouse'].map((type) => (
                        <button
                          key={type}
                          onClick={() => setFilter(type)}
                          className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                            filter === type
                              ? 'bg-primary-600 text-white'
                              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                          }`}
                        >
                          {type === 'all' ? 'All Properties' : type.charAt(0).toUpperCase() + type.slice(1)}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Properties Grid */}
                {properties.length === 0 ? (
                  <div className="text-center py-12 bg-white rounded-lg shadow">
                    <div className="text-gray-400 text-6xl mb-4">🏠</div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                      No Properties Listed
                    </h3>
                    <p className="text-gray-600">
                      This agent hasn't listed any properties yet.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {properties.map((property) => (
                      <PropertyCard key={property._id} property={property} />
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Reviews Tab */}
            {activeTab === 'reviews' && (
              <div>
                {/* Review Stats */}
                <div className="bg-white rounded-lg shadow p-6 mb-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="text-center">
                      <div className="text-5xl font-bold text-gray-900 mb-2">
                        {agent.rating?.toFixed(1) || '0.0'}
                      </div>
                      <div className="flex justify-center mb-2">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`h-6 w-6 ${
                              i < Math.floor(agent.rating)
                                ? 'text-yellow-400 fill-current'
                                : 'text-gray-300'
                            }`}
                          />
                        ))}
                      </div>
                      <div className="text-sm text-gray-600">
                        Based on {reviewsData?.stats?.totalReviews || 0} reviews
                      </div>
                    </div>

                    {/* Rating Distribution */}
                    <div className="col-span-2">
                      <h3 className="text-sm font-medium text-gray-700 mb-3">
                        Rating Distribution
                      </h3>
                      <div className="space-y-2">
                        {[5, 4, 3, 2, 1].map((stars) => {
                          const count = reviews.filter(r => Math.round(r.rating) === stars).length;
                          const percentage = reviews.length > 0 ? (count / reviews.length) * 100 : 0;
                          
                          return (
                            <div key={stars} className="flex items-center">
                              <div className="w-10 text-sm text-gray-600">
                                {stars} ★
                              </div>
                              <div className="flex-1 mx-3">
                                <div className="w-full bg-gray-200 rounded-full h-2">
                                  <div
                                    className="bg-yellow-500 h-2 rounded-full"
                                    style={{ width: `${percentage}%` }}
                                  ></div>
                                </div>
                              </div>
                              <div className="w-10 text-sm text-gray-600 text-right">
                                {count}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Reviews List */}
                <div className="space-y-6">
                  {reviews.length === 0 ? (
                    <div className="text-center py-12 bg-white rounded-lg shadow">
                      <div className="text-gray-400 text-6xl mb-4">📝</div>
                      <h3 className="text-lg font-medium text-gray-900 mb-2">
                        No Reviews Yet
                      </h3>
                      <p className="text-gray-600 mb-6">
                        Be the first to review this agent.
                      </p>
                      <button
                        onClick={() => setShowContactForm(true)}
                        className="px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition"
                      >
                        Write a Review
                      </button>
                    </div>
                  ) : (
                    reviews.map((review) => (
                      <div key={review._id} className="bg-white rounded-lg shadow p-6">
                        <div className="flex justify-between items-start mb-4">
                          <div className="flex items-center space-x-3">
                            <img
                              src={review.user?.profileImage || '/default-avatar.png'}
                              alt={review.user?.name}
                              className="h-10 w-10 rounded-full"
                            />
                            <div>
                              <div className="font-medium text-gray-900">
                                {review.user?.name}
                              </div>
                              <div className="flex items-center">
                                <div className="flex">
                                  {[...Array(5)].map((_, i) => (
                                    <Star
                                      key={i}
                                      className={`h-4 w-4 ${
                                        i < review.rating
                                          ? 'text-yellow-400 fill-current'
                                          : 'text-gray-300'
                                      }`}
                                    />
                                  ))}
                                </div>
                                <span className="ml-2 text-sm text-gray-600">
                                  {new Date(review.createdAt).toLocaleDateString()}
                                </span>
                              </div>
                            </div>
                          </div>
                          {review.verifiedPurchase && (
                            <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full">
                              Verified Purchase
                            </span>
                          )}
                        </div>
                        
                        <p className="text-gray-700 mb-4">{review.comment}</p>
                        
                        {review.categories?.length > 0 && (
                          <div className="flex flex-wrap gap-2 mb-4">
                            {review.categories.map((cat, idx) => (
                              <span
                                key={idx}
                                className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded"
                              >
                                {cat}
                              </span>
                            ))}
                          </div>
                        )}

                        {review.response && (
                          <div className="mt-4 pl-4 border-l-4 border-primary-200 bg-primary-50 p-4 rounded">
                            <div className="text-sm font-medium text-gray-900 mb-1">
                              Agent's Response
                            </div>
                            <p className="text-sm text-gray-700">{review.response.comment}</p>
                            <div className="text-xs text-gray-500 mt-2">
                              {new Date(review.response.respondedAt).toLocaleDateString()}
                            </div>
                          </div>
                        )}

                        <div className="mt-4 flex justify-between items-center">
                          <div className="flex items-center space-x-4 text-sm text-gray-500">
                            <button className="flex items-center hover:text-gray-700">
                              <CheckCircle className="h-4 w-4 mr-1" />
                              Helpful ({review.helpful || 0})
                            </button>
                            <button className="flex items-center hover:text-gray-700">
                              <MessageSquare className="h-4 w-4 mr-1" />
                              Reply
                            </button>
                          </div>
                          {review.reported && (
                            <span className="text-xs text-red-600 flex items-center">
                              <AlertTriangle className="h-3 w-3 mr-1" />
                              Reported
                            </span>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Write Review Button */}
                <div className="mt-6 text-center">
                  <button
                    onClick={() => setShowContactForm(true)}
                    className="px-8 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition font-medium"
                  >
                    Write a Review
                  </button>
                </div>
              </div>
            )}

            {/* Stats Tab */}
            {activeTab === 'stats' && (
              <div className="space-y-6">
                {/* Performance Metrics */}
                <div className="bg-white rounded-lg shadow p-6">
                  <h2 className="text-xl font-bold text-gray-900 mb-6">Performance Metrics</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div>
                        <div className="flex justify-between mb-1">
                          <span className="text-sm font-medium text-gray-700">
                            Response Rate
                          </span>
                          <span className="text-sm font-bold text-gray-900">
                            {agent.stats?.responseRate || 0}%
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-green-500 h-2 rounded-full"
                            style={{ width: `${agent.stats?.responseRate || 0}%` }}
                          ></div>
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between mb-1">
                          <span className="text-sm font-medium text-gray-700">
                            Average Response Time
                          </span>
                          <span className="text-sm font-bold text-gray-900">
                            {agent.stats?.averageResponseTime || 'N/A'} hours
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className={`h-2 rounded-full ${
                              (agent.stats?.averageResponseTime || 24) <= 2
                                ? 'bg-green-500'
                                : (agent.stats?.averageResponseTime || 24) <= 12
                                ? 'bg-yellow-500'
                                : 'bg-red-500'
                            }`}
                            style={{ width: '100%' }}
                          ></div>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                        <div>
                          <div className="text-2xl font-bold text-gray-900">
                            {stats.totalViews?.toLocaleString() || 0}
                          </div>
                          <div className="text-sm text-gray-600">Profile Views</div>
                        </div>
                        <Eye className="h-8 w-8 text-blue-500" />
                      </div>

                      <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
                        <div>
                          <div className="text-2xl font-bold text-gray-900">
                            {stats.totalContacts || 0}
                          </div>
                          <div className="text-sm text-gray-600">Total Leads</div>
                        </div>
                        <Users className="h-8 w-8 text-green-500" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Monthly Performance */}
                <div className="bg-white rounded-lg shadow p-6">
                  <h2 className="text-xl font-bold text-gray-900 mb-6">Monthly Performance</h2>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {[
                      { label: 'Properties Listed', value: 12, change: '+2' },
                      { label: 'Leads Generated', value: 48, change: '+8' },
                      { label: 'Deals Closed', value: 6, change: '+1' }
                    ].map((metric, index) => (
                      <div key={index} className="p-4 border rounded-lg">
                        <div className="text-2xl font-bold text-gray-900 mb-1">
                          {metric.value}
                        </div>
                        <div className="text-sm text-gray-600 mb-2">{metric.label}</div>
                        <div className="flex items-center text-sm text-green-600">
                          <TrendingUp className="h-4 w-4 mr-1" />
                          {metric.change} from last month
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Activity Timeline */}
                <div className="bg-white rounded-lg shadow p-6">
                  <h2 className="text-xl font-bold text-gray-900 mb-6">Recent Activity</h2>
                  <div className="space-y-4">
                    {[
                      { action: 'Listed new property', time: '2 hours ago', type: 'property' },
                      { action: 'Responded to inquiry', time: '5 hours ago', type: 'message' },
                      { action: 'Updated profile', time: '1 day ago', type: 'profile' },
                      { action: 'Closed deal', time: '2 days ago', type: 'deal' }
                    ].map((activity, index) => (
                      <div key={index} className="flex items-center p-3 border rounded-lg">
                        <div className={`p-2 rounded-full mr-3 ${
                          activity.type === 'property' ? 'bg-blue-100 text-blue-600' :
                          activity.type === 'message' ? 'bg-green-100 text-green-600' :
                          activity.type === 'profile' ? 'bg-purple-100 text-purple-600' :
                          'bg-yellow-100 text-yellow-600'
                        }`}>
                          {activity.type === 'property' && <Home className="h-5 w-5" />}
                          {activity.type === 'message' && <MessageSquare className="h-5 w-5" />}
                          {activity.type === 'profile' && <User className="h-5 w-5" />}
                          {activity.type === 'deal' && <CheckCircle className="h-5 w-5" />}
                        </div>
                        <div className="flex-1">
                          <div className="font-medium text-gray-900">{activity.action}</div>
                          <div className="text-sm text-gray-600">{activity.time}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Contact Form Modal */}
      {showContactForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-900">Contact Agent</h2>
                <button
                  onClick={() => setShowContactForm(false)}
                  className="text-gray-400 hover:text-gray-500"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleContactSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={contactForm.name}
                    onChange={(e) => setContactForm({...contactForm, name: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={contactForm.email}
                    onChange={(e) => setContactForm({...contactForm, email: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={contactForm.phone}
                    onChange={(e) => setContactForm({...contactForm, phone: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Message *
                  </label>
                  <textarea
                    rows="4"
                    required
                    value={contactForm.message}
                    onChange={(e) => setContactForm({...contactForm, message: e.target.value})}
                    placeholder={`Hi ${agent.user?.name}, I'm interested in your services...`}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  ></textarea>
                </div>

                <div className="flex space-x-4 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowContactForm(false)}
                    className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={sendMessageMutation.isLoading}
                    className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition disabled:opacity-50"
                  >
                    {sendMessageMutation.isLoading ? 'Sending...' : 'Send Message'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Report Button (Floating) */}
      <div className="fixed bottom-6 right-6 z-40">
        <div className="relative group">
          <button
            onClick={handleReport}
            className="p-3 bg-red-600 text-white rounded-full shadow-lg hover:bg-red-700 transition"
            title="Report Agent"
          >
            <Flag className="h-5 w-5" />
          </button>
          <div className="absolute bottom-full right-0 mb-2 w-48 bg-white rounded-lg shadow-lg p-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all">
            <div className="text-sm text-gray-700 p-2">
              Report this agent for suspicious activity or policy violations
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AgentProfile;