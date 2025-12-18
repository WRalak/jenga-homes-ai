import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Bed, 
  Bath, 
  Square, 
  MapPin, 
  Star, 
  Eye,
  TrendingUp
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

const PropertyCard = ({ property }) => {
  const { t } = useLanguage();

  const formatPrice = (price, currency) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency || 'KES'
    }).format(price);
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      approved: { color: 'bg-green-100 text-green-800', label: 'Available' },
      pending: { color: 'bg-yellow-100 text-yellow-800', label: 'Pending' },
      sold: { color: 'bg-red-100 text-red-800', label: 'Sold' },
      rented: { color: 'bg-blue-100 text-blue-800', label: 'Rented' }
    };
    
    const config = statusConfig[status] || { color: 'bg-gray-100 text-gray-800', label: status };
    
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full ${config.color}`}>
        {config.label}
      </span>
    );
  };

  return (
    <div className="bg-[#EBE1D1] rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow duration-300">
      {/* Image Section */}
      <div className="relative h-48 overflow-hidden">
        <img
          src={property.images?.[0]?.url || '/property-placeholder.jpg'}
          alt={property.title}
          className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
        />
        
        {/* Badges */}
        <div className="absolute top-3 left-3 flex space-x-2">
          {property.featured && (
            <span className="bg-primary-600 text-white px-2 py-1 text-xs font-medium rounded">
              <TrendingUp size={12} className="inline mr-1" />
              Featured
            </span>
          )}
          {getStatusBadge(property.status)}
        </div>
        
        {/* Price */}
        <div className="absolute bottom-3 left-3">
          <span className="bg-white px-3 py-1 rounded-md text-lg font-bold text-gray-900 shadow">
            {formatPrice(property.price, property.currency)}
          </span>
        </div>
      </div>

      {/* Content Section */}
      <div className="p-4">
        <h3 className="text-lg font-semibold text-gray-900 mb-2 truncate">
          {property.title}
        </h3>
        
        {/* Location */}
        <div className="flex items-center text-gray-600 mb-3">
          <MapPin size={16} className="mr-1" />
          <span className="text-sm truncate">
            {property.location?.address || property.location?.city}
          </span>
        </div>
        
        {/* Specifications */}
        <div className="flex items-center justify-between mb-4">
          {property.specifications?.bedrooms !== undefined && (
            <div className="flex items-center">
              <Bed size={18} className="text-gray-500 mr-1" />
              <span className="text-sm text-gray-700">
                {property.specifications.bedrooms} {t('bedrooms')}
              </span>
            </div>
          )}
          
          {property.specifications?.bathrooms !== undefined && (
            <div className="flex items-center">
              <Bath size={18} className="text-gray-500 mr-1" />
              <span className="text-sm text-gray-700">
                {property.specifications.bathrooms} {t('bathrooms')}
              </span>
            </div>
          )}
          
          {property.specifications?.squareFeet && (
            <div className="flex items-center">
              <Square size={18} className="text-gray-500 mr-1" />
              <span className="text-sm text-gray-700">
                {property.specifications.squareFeet} sqft
              </span>
            </div>
          )}
        </div>
        
        {/* Amenities Preview */}
        {property.amenities?.length > 0 && (
          <div className="mb-4">
            <div className="flex flex-wrap gap-1">
              {property.amenities.slice(0, 3).map((amenity, index) => (
                <span
                  key={index}
                  className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded"
                >
                  {amenity.replace('-', ' ')}
                </span>
              ))}
              {property.amenities.length > 3 && (
                <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                  +{property.amenities.length - 3}
                </span>
              )}
            </div>
          </div>
        )}
        
        {/* Stats */}
        <div className="flex items-center justify-between text-sm text-gray-500 border-t pt-3">
          <div className="flex items-center">
            <Eye size={16} className="mr-1" />
            <span>{property.views || 0} views</span>
          </div>
          
          {property.agent?.rating && (
            <div className="flex items-center">
              <Star size={16} className="text-yellow-500 mr-1" />
              <span>{property.agent.rating.toFixed(1)}</span>
            </div>
          )}
        </div>
        
        {/* Action Buttons */}
        <div className="mt-4 flex space-x-3">
         <Link
  to={`/properties/${property._id}`}
  className="flex-1 bg-primary-600 text-white text-center py-2 rounded-md hover:bg-primary-700 transition font-medium"
>
  {t('view.details')}
</Link>
          {property.agent && (
            <button className="px-4 py-2 border border-primary-600 text-primary-600 rounded-md hover:bg-primary-50 transition">
              {t('contact.agent')}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default PropertyCard;