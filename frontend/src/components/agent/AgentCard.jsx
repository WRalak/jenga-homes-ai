import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Star, 
  MapPin, 
  Briefcase, 
  Phone, 
  Mail, 
  CheckCircle,
  Award,
  TrendingUp,
  Shield
} from 'lucide-react';

const AgentCard = ({ agent }) => {
  const calculateExperience = (experience) => {
    if (experience < 1) return 'Less than 1 year';
    if (experience === 1) return '1 year';
    return `${experience} years`;
  };

  const formatStats = (stats) => {
    if (!stats) return null;
    
    return {
      properties: stats.totalProperties || 0,
      active: stats.activeProperties || 0,
      views: stats.totalViews?.toLocaleString() || '0',
      conversion: stats.conversions || 0
    };
  };

  const stats = formatStats(agent.stats);
  const agentUser = agent.user || agent;

  return (
    <div className="bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300">
      {/* Header with Agent Info */}
      <div className="p-6">
        <div className="flex items-start space-x-4">
          {/* Agent Avatar */}
          <div className="relative">
            <img
              src={agentUser.profileImage || '/default-agent.png'}
              alt={agentUser.name}
              className="h-20 w-20 rounded-full object-cover border-4 border-white shadow"
            />
            {agent.verified && (
              <div className="absolute bottom-0 right-0">
                <div className="bg-green-500 text-white p-1 rounded-full">
                  <Shield size={12} />
                </div>
              </div>
            )}
          </div>

          {/* Agent Details */}
          <div className="flex-1">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-xl font-bold text-gray-900">{agentUser.name}</h3>
                <p className="text-primary-600 font-medium">{agent.agencyName}</p>
                
                {/* Rating */}
                <div className="flex items-center mt-2">
                  <div className="flex items-center">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        size={16}
                        className={`${
                          i < Math.floor(agent.rating || 0)
                            ? 'text-yellow-500 fill-yellow-500'
                            : 'text-gray-300'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="ml-2 text-sm font-medium text-gray-900">
                    {agent.rating?.toFixed(1) || '0.0'}
                  </span>
                  <span className="ml-1 text-sm text-gray-500">
                    ({agent.totalReviews || 0} reviews)
                  </span>
                </div>
              </div>

              {/* Featured Badge */}
              {agent.isFeatured && (
                <span className="px-3 py-1 bg-primary-100 text-primary-800 text-xs font-medium rounded-full flex items-center">
                  <TrendingUp size={12} className="mr-1" />
                  Featured
                </span>
              )}
            </div>

            {/* Specializations */}
            {agent.profilePage?.specializations && (
              <div className="mt-3">
                <div className="flex flex-wrap gap-2">
                  {agent.profilePage.specializations.slice(0, 3).map((spec, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-gray-100 text-gray-700 text-xs font-medium rounded-full"
                    >
                      {spec}
                    </span>
                  ))}
                  {agent.profilePage.specializations.length > 3 && (
                    <span className="px-3 py-1 bg-gray-100 text-gray-700 text-xs font-medium rounded-full">
                      +{agent.profilePage.specializations.length - 3}
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Location & Experience */}
        <div className="mt-4 grid grid-cols-2 gap-4">
          <div className="flex items-center text-gray-600">
            <MapPin size={16} className="mr-2" />
            <span className="text-sm truncate">
              {agent.profilePage?.officeAddress?.city || agentUser.country}
            </span>
          </div>
          <div className="flex items-center text-gray-600">
            <Briefcase size={16} className="mr-2" />
            <span className="text-sm">
              {calculateExperience(agent.profilePage?.experience || 0)}
            </span>
          </div>
        </div>

        {/* Bio Excerpt */}
        {agent.profilePage?.bio && (
          <p className="mt-4 text-gray-600 text-sm line-clamp-2">
            {agent.profilePage.bio}
          </p>
        )}

        {/* Stats */}
        {stats && (
          <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">{stats.properties}</div>
              <div className="text-xs text-gray-500">Properties</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">{stats.active}</div>
              <div className="text-xs text-gray-500">Active</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">{stats.views}</div>
              <div className="text-xs text-gray-500">Views</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">{stats.conversion}%</div>
              <div className="text-xs text-gray-500">Conversion</div>
            </div>
          </div>
        )}

        {/* Languages */}
        {agent.profilePage?.languages && agent.profilePage.languages.length > 0 && (
          <div className="mt-4">
            <div className="flex items-center text-sm text-gray-500">
              <Award size={14} className="mr-2" />
              <span>Languages: </span>
              <div className="ml-2 flex flex-wrap gap-1">
                {agent.profilePage.languages.slice(0, 3).map((lang, index) => (
                  <span key={index} className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">
                    {lang}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Footer with Action Buttons */}
      <div className="bg-gray-50 px-6 py-4 border-t">
        <div className="flex items-center justify-between">
          <div className="flex space-x-3">
            <button className="p-2 text-gray-600 hover:text-primary-600 hover:bg-white rounded-full transition">
              <Phone size={18} />
            </button>
            <button className="p-2 text-gray-600 hover:text-primary-600 hover:bg-white rounded-full transition">
              <Mail size={18} />
            </button>
          </div>
          
          <div className="flex space-x-3">
            <Link
              to={`/agents/${agent._id}`}
              className="px-4 py-2 border border-primary-600 text-primary-600 font-medium rounded-lg hover:bg-primary-50 transition"
            >
              View Profile
            </Link>
            <button className="px-4 py-2 bg-primary-600 text-white font-medium rounded-lg hover:bg-primary-700 transition">
              Contact
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AgentCard;