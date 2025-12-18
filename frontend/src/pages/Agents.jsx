import React, { useState, useEffect } from 'react';
import { useQuery } from 'react-query';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import AgentCard from '../components/agent/AgentCard';
import SearchBar from '../components/common/SearchBar';
import {
  Filter,
  MapPin,
  Star,
  Users,
  Trophy,
  TrendingUp,
  Shield,
  Award,
  Sparkles,
  ChevronDown,
  Grid,
  List,
  X,
  RefreshCw
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const AgentsPage = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [filters, setFilters] = useState({
    search: '',
    country: '',
    city: '',
    specialization: '',
    minRating: '',
    minExperience: '',
    verified: false,
    featured: false
  });
  const [viewMode, setViewMode] = useState('grid'); // grid or list
  const [showFilters, setShowFilters] = useState(false);
  const [sortBy, setSortBy] = useState('rating');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;

  // Fetch agents data
  const { data: agentsData, isLoading, error, refetch } = useQuery(
    ['agents', filters, sortBy, currentPage],
    async () => {
      const params = new URLSearchParams({
        page: currentPage,
        limit: itemsPerPage,
        ...Object.fromEntries(
          Object.entries(filters).filter(([_, value]) => value !== '' && value !== false)
        ),
        sort: sortBy
      });
      
      const res = await axios.get(`/api/agents?${params}`);
      return res.data;
    }
  );

  const specializations = [
    'Residential',
    'Commercial',
    'Luxury Properties',
    'Property Management',
    'Rentals',
    'Land Sales',
    'Warehouse',
    'Agricultural'
  ];

  const countries = [
    'Kenya',
    'Uganda',
    'Tanzania',
    'Rwanda',
    'Burundi'
  ];

  const citiesByCountry = {
    Kenya: ['Nairobi', 'Mombasa', 'Kisumu', 'Nakuru', 'Eldoret'],
    Uganda: ['Kampala', 'Entebbe', 'Jinja', 'Gulu', 'Mbale'],
    Tanzania: ['Dar es Salaam', 'Dodoma', 'Arusha', 'Mwanza', 'Zanzibar'],
    Rwanda: ['Kigali', 'Butare', 'Gisenyi', 'Ruhengeri'],
    Burundi: ['Bujumbura', 'Gitega', 'Ngozi', 'Muyinga']
  };

  const sortOptions = [
    { value: 'rating', label: 'Highest Rated', icon: <Star size={16} /> },
    { value: 'experience', label: 'Most Experienced', icon: <Trophy size={16} /> },
    { value: 'newest', label: 'Newest', icon: <Sparkles size={16} /> },
    { value: 'featured', label: 'Featured', icon: <TrendingUp size={16} /> },
    { value: 'properties', label: 'Most Properties', icon: <Grid size={16} /> }
  ];

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    if (key === 'country') {
      setFilters(prev => ({ ...prev, city: '' }));
    }
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setFilters({
      search: '',
      country: '',
      city: '',
      specialization: '',
      minRating: '',
      minExperience: '',
      verified: false,
      featured: false
    });
    setCurrentPage(1);
  };

  const handleSearch = (searchParams) => {
    setFilters(prev => ({ ...prev, ...searchParams }));
    setCurrentPage(1);
  };

  const stats = agentsData?.data ? {
    total: agentsData.data.length,
    verified: agentsData.data.filter(a => a.verified).length,
    featured: agentsData.data.filter(a => a.isFeatured).length,
    averageRating: (agentsData.data.reduce((sum, a) => sum + (a.rating || 0), 0) / agentsData.data.length).toFixed(1),
    totalProperties: agentsData.data.reduce((sum, a) => sum + (a.stats?.activeProperties || 0), 0)
  } : {
    total: 0,
    verified: 0,
    featured: 0,
    averageRating: 0,
    totalProperties: 0
  };

  const totalPages = agentsData ? Math.ceil(agentsData.total / itemsPerPage) : 0;

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 mb-4">⚠️</div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Error Loading Agents</h1>
          <p className="text-gray-600 mb-6">Please try again or contact support.</p>
          <button
            onClick={() => refetch()}
            className="px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-primary-700 to-primary-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">Find Expert Real Estate Agents</h1>
            <p className="text-xl opacity-90 max-w-3xl mx-auto mb-8">
              Connect with verified agents who understand the local market and can help you find your perfect property
            </p>
            
            {/* Search Bar */}
            <div className="max-w-4xl mx-auto">
              <SearchBar
                onSearch={handleSearch}
                initialValues={filters}
                isHero={true}
                className="mt-8"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-6">
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900">{stats.total}</div>
                <div className="text-sm text-gray-600">Total Agents</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900">{stats.verified}</div>
                <div className="text-sm text-gray-600 flex items-center justify-center">
                  <Shield className="h-3 w-3 mr-1 text-green-500" />
                  Verified
                </div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900">{stats.featured}</div>
                <div className="text-sm text-gray-600 flex items-center justify-center">
                  <Award className="h-3 w-3 mr-1 text-yellow-500" />
                  Featured
                </div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900">{stats.averageRating}</div>
                <div className="text-sm text-gray-600 flex items-center justify-center">
                  <Star className="h-3 w-3 mr-1 text-yellow-500" />
                  Avg Rating
                </div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900">{stats.totalProperties}</div>
                <div className="text-sm text-gray-600">Active Properties</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Filters Sidebar */}
          <div className={`lg:w-64 ${showFilters ? 'block' : 'hidden lg:block'}`}>
            <div className="bg-white rounded-lg shadow p-6 sticky top-24">
              {/* Filters Header */}
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-lg font-semibold text-gray-900">Filters</h2>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={clearFilters}
                    className="text-sm text-primary-600 hover:text-primary-700"
                  >
                    Clear All
                  </button>
                  <button
                    onClick={() => setShowFilters(false)}
                    className="lg:hidden text-gray-500 hover:text-gray-700"
                  >
                    <X size={20} />
                  </button>
                </div>
              </div>

              {/* Country */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Country
                </label>
                <select
                  value={filters.country}
                  onChange={(e) => handleFilterChange('country', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  <option value="">All Countries</option>
                  {countries.map(country => (
                    <option key={country} value={country}>{country}</option>
                  ))}
                </select>
              </div>

              {/* City */}
              {filters.country && citiesByCountry[filters.country] && (
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    City
                  </label>
                  <select
                    value={filters.city}
                    onChange={(e) => handleFilterChange('city', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  >
                    <option value="">All Cities</option>
                    {citiesByCountry[filters.country].map(city => (
                      <option key={city} value={city}>{city}</option>
                    ))}
                  </select>
                </div>
              )}

              {/* Specialization */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Specialization
                </label>
                <select
                  value={filters.specialization}
                  onChange={(e) => handleFilterChange('specialization', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  <option value="">All Specializations</option>
                  {specializations.map(spec => (
                    <option key={spec} value={spec.toLowerCase()}>{spec}</option>
                  ))}
                </select>
              </div>

              {/* Min Rating */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Minimum Rating
                </label>
                <select
                  value={filters.minRating}
                  onChange={(e) => handleFilterChange('minRating', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  <option value="">Any Rating</option>
                  <option value="4.5">4.5+ Stars</option>
                  <option value="4.0">4.0+ Stars</option>
                  <option value="3.5">3.5+ Stars</option>
                  <option value="3.0">3.0+ Stars</option>
                </select>
              </div>

              {/* Min Experience */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Minimum Experience
                </label>
                <select
                  value={filters.minExperience}
                  onChange={(e) => handleFilterChange('minExperience', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  <option value="">Any Experience</option>
                  <option value="10">10+ Years</option>
                  <option value="5">5+ Years</option>
                  <option value="3">3+ Years</option>
                  <option value="1">1+ Years</option>
                </select>
              </div>

              {/* Checkboxes */}
              <div className="space-y-4">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={filters.verified}
                    onChange={(e) => handleFilterChange('verified', e.target.checked)}
                    className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                  />
                  <span className="ml-2 text-sm text-gray-700">
                    Verified Agents Only
                  </span>
                  <Shield className="h-4 w-4 ml-2 text-green-500" />
                </label>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={filters.featured}
                    onChange={(e) => handleFilterChange('featured', e.target.checked)}
                    className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                  />
                  <span className="ml-2 text-sm text-gray-700">
                    Featured Agents Only
                  </span>
                  <Award className="h-4 w-4 ml-2 text-yellow-500" />
                </label>
              </div>

              {/* Apply Filters Button (Mobile) */}
              <button
                onClick={() => setShowFilters(false)}
                className="w-full mt-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition font-medium lg:hidden"
              >
                Apply Filters
              </button>
            </div>

            {/* Become an Agent CTA */}
            <div className="mt-6 bg-gradient-to-br from-primary-600 to-primary-800 rounded-lg p-6 text-white">
              <h3 className="font-bold text-lg mb-2">Become an Agent</h3>
              <p className="text-sm opacity-90 mb-4">
                Join our network of professional real estate agents and grow your business
              </p>
              <button
                onClick={() => navigate('/register?role=agent')}
                className="w-full py-2 bg-white text-primary-600 font-medium rounded-lg hover:bg-gray-100 transition"
              >
                Get Started
              </button>
            </div>
          </div>

          {/* Agents Listing */}
          <div className="flex-1">
            {/* Header */}
            <div className="bg-white rounded-lg shadow p-4 mb-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between space-y-4 md:space-y-0">
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">
                    {agentsData?.total?.toLocaleString() || 0} Agents Found
                  </h2>
                  <p className="text-gray-600">
                    {filters.country ? `in ${filters.country}` : 'across East Africa'}
                    {filters.city && `, ${filters.city}`}
                  </p>
                </div>

                <div className="flex items-center space-x-4">
                  {/* View Toggle */}
                  <div className="flex border border-gray-300 rounded-lg">
                    <button
                      onClick={() => setViewMode('grid')}
                      className={`px-4 py-2 rounded-l-lg ${
                        viewMode === 'grid'
                          ? 'bg-primary-600 text-white'
                          : 'bg-white text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      <Grid size={20} />
                    </button>
                    <button
                      onClick={() => setViewMode('list')}
                      className={`px-4 py-2 rounded-r-lg ${
                        viewMode === 'list'
                          ? 'bg-primary-600 text-white'
                          : 'bg-white text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      <List size={20} />
                    </button>
                  </div>

                  {/* Sort */}
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-gray-600">Sort by:</span>
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      className="border-none bg-transparent focus:ring-0 focus:outline-none text-primary-600 font-medium"
                    >
                      {sortOptions.map(option => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Filter Toggle (Mobile) */}
                  <button
                    onClick={() => setShowFilters(!showFilters)}
                    className="lg:hidden flex items-center px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                  >
                    <Filter size={20} className="mr-2" />
                    Filters
                    {showFilters ? (
                      <ChevronDown size={16} className="ml-2 rotate-180" />
                    ) : (
                      <ChevronDown size={16} className="ml-2" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Loading State */}
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="animate-pulse">
                    <div className="bg-gray-200 h-64 rounded-lg mb-4"></div>
                    <div className="h-4 bg-gray-200 rounded mb-2"></div>
                    <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                  </div>
                ))}
              </div>
            ) : (
              <>
                {/* No Results */}
                {agentsData?.data?.length === 0 ? (
                  <div className="text-center py-12 bg-white rounded-lg shadow">
                    <div className="text-gray-400 text-6xl mb-4">👤</div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                      No Agents Found
                    </h3>
                    <p className="text-gray-600 mb-6">
                      Try adjusting your filters or search criteria
                    </p>
                    <button
                      onClick={clearFilters}
                      className="px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition"
                    >
                      Clear All Filters
                    </button>
                  </div>
                ) : (
                  <>
                    {/* Grid View */}
                    {viewMode === 'grid' && (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {agentsData?.data?.map((agent) => (
                          <AgentCard key={agent._id} agent={agent} />
                        ))}
                      </div>
                    )}

                    {/* List View */}
                    {viewMode === 'list' && (
                      <div className="space-y-4">
                        {agentsData?.data?.map((agent) => (
                          <div key={agent._id} className="bg-white rounded-lg shadow p-6 hover:shadow-md transition-shadow">
                            <div className="flex items-start space-x-4">
                              {/* Agent Image */}
                              <img
                                src={agent.user?.profileImage || '/default-avatar.png'}
                                alt={agent.user?.name}
                                className="h-20 w-20 rounded-lg object-cover"
                              />
                              
                              {/* Agent Info */}
                              <div className="flex-1">
                                <div className="flex items-start justify-between">
                                  <div>
                                    <h3 className="text-lg font-semibold text-gray-900">
                                      {agent.user?.name}
                                    </h3>
                                    <p className="text-primary-600 font-medium">
                                      {agent.agencyName}
                                    </p>
                                  </div>
                                  <div className="flex items-center space-x-2">
                                    {agent.verified && (
                                      <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full flex items-center">
                                        <Shield className="h-3 w-3 mr-1" />
                                        Verified
                                      </span>
                                    )}
                                    {agent.isFeatured && (
                                      <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs font-medium rounded-full flex items-center">
                                        <Award className="h-3 w-3 mr-1" />
                                        Featured
                                      </span>
                                    )}
                                  </div>
                                </div>

                                <div className="mt-2 flex items-center space-x-4 text-sm text-gray-600">
                                  <div className="flex items-center">
                                    <Star className="h-4 w-4 text-yellow-500 mr-1" />
                                    <span>{agent.rating?.toFixed(1)} ({agent.totalReviews || 0} reviews)</span>
                                  </div>
                                  <div className="flex items-center">
                                    <Trophy className="h-4 w-4 text-blue-500 mr-1" />
                                    <span>{agent.profilePage?.experience || 0} years experience</span>
                                  </div>
                                  <div className="flex items-center">
                                    <MapPin className="h-4 w-4 text-gray-500 mr-1" />
                                    <span>{agent.user?.country}</span>
                                  </div>
                                </div>

                                <p className="mt-3 text-gray-700 line-clamp-2">
                                  {agent.profilePage?.bio || 'Professional real estate agent with extensive experience in the local market.'}
                                </p>

                                <div className="mt-4 flex items-center justify-between">
                                  <div className="flex flex-wrap gap-2">
                                    {agent.profilePage?.specializations?.slice(0, 3).map((spec, idx) => (
                                      <span
                                        key={idx}
                                        className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded"
                                      >
                                        {spec}
                                      </span>
                                    ))}
                                  </div>
                                  <button
                                    onClick={() => navigate(`/agents/${agent._id}`)}
                                    className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition text-sm font-medium"
                                  >
                                    View Profile
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Pagination */}
                    {totalPages > 1 && (
                      <div className="mt-8 flex justify-center">
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                            disabled={currentPage === 1}
                            className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                          >
                            Previous
                          </button>
                          
                          {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                            let pageNum;
                            if (totalPages <= 5) {
                              pageNum = i + 1;
                            } else {
                              const current = currentPage;
                              if (current <= 3) {
                                pageNum = i + 1;
                              } else if (current >= totalPages - 2) {
                                pageNum = totalPages - 4 + i;
                              } else {
                                pageNum = current - 2 + i;
                              }
                            }

                            return (
                              <button
                                key={pageNum}
                                onClick={() => setCurrentPage(pageNum)}
                                className={`px-4 py-2 border rounded-lg ${
                                  currentPage === pageNum
                                    ? 'border-primary-500 bg-primary-50 text-primary-600'
                                    : 'border-gray-300 hover:bg-gray-50'
                                }`}
                              >
                                {pageNum}
                              </button>
                            );
                          })}

                          <button
                            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                            disabled={currentPage === totalPages}
                            className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                          >
                            Next
                          </button>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </>
            )}
          </div>
        </div>

        {/* Why Choose Our Agents */}
        <div className="mt-16">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
            Why Choose Jenga Homes Agents
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white p-8 rounded-xl shadow-lg text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-100 text-primary-600 rounded-full mb-6">
                <Shield className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">Verified & Trusted</h3>
              <p className="text-gray-600">
                All agents undergo strict verification including license checks, background verification, and document validation.
              </p>
            </div>
            
            <div className="bg-white p-8 rounded-xl shadow-lg text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-yellow-100 text-yellow-600 rounded-full mb-6">
                <Trophy className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">Local Experts</h3>
              <p className="text-gray-600">
                Our agents have deep knowledge of local markets, pricing trends, and neighborhood insights across East Africa.
              </p>
            </div>
            
            <div className="bg-white p-8 rounded-xl shadow-lg text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 text-green-600 rounded-full mb-6">
                <Sparkles className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">AI-Powered Match</h3>
              <p className="text-gray-600">
                Our AI system matches you with agents based on your specific needs, preferences, and property requirements.
              </p>
            </div>
          </div>
        </div>

        {/* Testimonials */}
        <div className="mt-16 bg-gradient-to-r from-primary-50 to-primary-100 rounded-2xl p-8 md:p-12">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
            What Our Clients Say
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                quote: "My Jenga Homes agent found me the perfect apartment in Nairobi within a week! Professional and highly recommended.",
                author: "Sarah M.",
                location: "Nairobi, Kenya",
                rating: 5
              },
              {
                quote: "As a first-time home buyer in Kampala, the guidance from my agent was invaluable. Made the process smooth and stress-free.",
                author: "David K.",
                location: "Kampala, Uganda",
                rating: 5
              },
              {
                quote: "Sold my commercial property in Dar es Salaam at a great price thanks to the expert marketing and negotiation skills.",
                author: "Fatima A.",
                location: "Dar es Salaam, Tanzania",
                rating: 5
              }
            ].map((testimonial, index) => (
              <div key={index} className="bg-white rounded-xl p-6 shadow-lg">
                <div className="flex mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="h-5 w-5 text-yellow-500 fill-current" />
                  ))}
                </div>
                <p className="text-gray-700 italic mb-6">"{testimonial.quote}"</p>
                <div>
                  <div className="font-semibold text-gray-900">{testimonial.author}</div>
                  <div className="text-sm text-gray-600">{testimonial.location}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* CTA Section */}
        <div className="mt-16 text-center">
          <div className="bg-gradient-to-r from-primary-600 to-primary-800 rounded-2xl p-12 text-white">
            <h2 className="text-3xl font-bold mb-4">Ready to Work with an Expert?</h2>
            <p className="text-xl opacity-90 mb-8 max-w-2xl mx-auto">
              Find the perfect agent to guide you through your real estate journey
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => navigate('/register?role=user')}
                className="px-8 py-3 bg-white text-primary-600 font-bold rounded-lg hover:bg-gray-100 transition text-lg"
              >
                Find an Agent
              </button>
              <button
                onClick={() => navigate('/register?role=agent')}
                className="px-8 py-3 border-2 border-white text-white font-bold rounded-lg hover:bg-white/10 transition text-lg"
              >
                Become an Agent
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AgentsPage;