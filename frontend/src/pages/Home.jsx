import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from 'react-query';
import axios from 'axios';
import PropertyCard from '../components/property/PropertyCard';
import PropertyMap from '../components/property/PropertyMap';
import SearchBar from '../components/common/SearchBar';
import { useLanguage } from '../context/LanguageContext';
import { 
  Home as HomeIcon,
  TrendingUp,
  Shield,
  Globe,
  Star,
  Users,
  MapPin,
  Filter
} from 'lucide-react';

const Home = () => {
  const { t } = useLanguage();
  const [featuredProperties, setFeaturedProperties] = useState([]);
  const [recentProperties, setRecentProperties] = useState([]);
  const [mapProperties, setMapProperties] = useState([]);
  const [stats, setStats] = useState({
    totalProperties: 0,
    totalAgents: 0,
    happyClients: 0,
    countries: 0
  });

  // Fetch featured properties
  const { isLoading: loadingFeatured } = useQuery(
    'featuredProperties',
    async () => {
      const res = await axios.get('/api/properties?featured=true&limit=6');
      return res.data.data;
    },
    {
      onSuccess: (data) => setFeaturedProperties(data)
    }
  );

  // Fetch recent properties
  const { isLoading: loadingRecent } = useQuery(
    'recentProperties',
    async () => {
      const res = await axios.get('/api/properties?limit=8&sort=newest');
      return res.data.data;
    },
    {
      onSuccess: (data) => {
        setRecentProperties(data);
        setMapProperties(data.slice(0, 10));
      }
    }
  );

  // Fetch stats
  useEffect(() => {
    const fetchStats = async () => {
      try {
        // In a real app, these would be API calls
        setStats({
          totalProperties: 1250,
          totalAgents: 240,
          happyClients: 8900,
          countries: 5
        });
      } catch (error) {
        console.error('Error fetching stats:', error);
      }
    };
    
    fetchStats();
  }, []);

  const features = [
    {
      icon: <TrendingUp className="h-8 w-8" />,
      title: 'AI-Powered Listings',
      description: 'Smart property recommendations and fraud detection powered by AI'
    },
    {
      icon: <Shield className="h-8 w-8" />,
      title: 'Verified Properties',
      description: 'All properties and agents go through strict verification process'
    },
    {
      icon: <Globe className="h-8 w-8" />,
      title: 'Multi-Language',
      description: 'Available in English and Swahili with AI translation'
    },
    {
      icon: <Star className="h-8 w-8" />,
      title: 'Agent Ratings',
      description: 'Verified reviews and ratings for all registered agents'
    }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-primary-600 to-primary-800 text-white">
        <div className="absolute inset-0 bg-black opacity-20"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Find Your Perfect Home in East Africa
            </h1>
            <p className="text-xl md:text-2xl mb-8 opacity-90">
              AI-powered real estate platform connecting buyers, sellers, and agents
            </p>
            
            {/* Search Bar */}
            <div className="max-w-3xl mx-auto">
              <SearchBar />
            </div>
            
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <div className="flex items-center">
                <MapPin className="h-5 w-5 mr-2" />
                <span>Kenya · Uganda · Tanzania · Rwanda · Burundi</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Why Choose Jenga Homes?
            </h2>
            <p className="text-lg text-gray-600 max-w-3xl mx-auto">
              We combine cutting-edge technology with local expertise to revolutionize 
              real estate in East Africa
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow"
              >
                <div className="text-primary-600 mb-4">{feature.icon}</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Properties */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h2 className="text-3xl font-bold text-gray-900">
                Featured Properties
              </h2>
              <p className="text-gray-600 mt-2">
                Handpicked premium listings with verified details
              </p>
            </div>
            <Link
              to="/properties"
              className="text-primary-600 hover:text-primary-700 font-medium"
            >
              View All →
            </Link>
          </div>
          
          {loadingFeatured ? (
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
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredProperties.map((property) => (
                <PropertyCard key={property._id} property={property} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-primary-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="text-4xl font-bold mb-2">
                {stats.totalProperties.toLocaleString()}+
              </div>
              <div className="text-primary-100">Properties Listed</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold mb-2">
                {stats.totalAgents}+
              </div>
              <div className="text-primary-100">Verified Agents</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold mb-2">
                {stats.happyClients.toLocaleString()}+
              </div>
              <div className="text-primary-100">Happy Clients</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold mb-2">
                {stats.countries}
              </div>
              <div className="text-primary-100">Countries</div>
            </div>
          </div>
        </div>
      </section>

      {/* Map Section */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Properties on Map
            </h2>
            <p className="text-gray-600">
              Explore properties across East Africa with our interactive map
            </p>
          </div>
          
          <div className="mb-8">
            <PropertyMap 
              properties={mapProperties}
              center={[-1.286389, 36.817223]} // Nairobi
              zoom={6}
            />
          </div>
        </div>
      </section>

      {/* Recent Properties */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h2 className="text-3xl font-bold text-gray-900">
                Recently Added Properties
              </h2>
              <p className="text-gray-600 mt-2">
                Fresh listings updated daily
              </p>
            </div>
            <Link
              to="/properties"
              className="text-primary-600 hover:text-primary-700 font-medium"
            >
              View All →
            </Link>
          </div>
          
          {loadingRecent ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="bg-gray-200 h-48 rounded-lg mb-4"></div>
                  <div className="h-4 bg-gray-200 rounded mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {recentProperties.map((property) => (
                <PropertyCard key={property._id} property={property} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-6">
            Ready to Find Your Dream Property?
          </h2>
          <p className="text-lg text-gray-600 mb-8">
            Join thousands of satisfied customers who found their perfect home 
            through Jenga Homes
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/register"
              className="px-8 py-3 bg-primary-600 text-white font-medium rounded-lg hover:bg-primary-700 transition"
            >
              Get Started Free
            </Link>
            <Link
              to="/properties"
              className="px-8 py-3 border border-primary-600 text-primary-600 font-medium rounded-lg hover:bg-primary-50 transition"
            >
              Browse Properties
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;