import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, MapPin, Filter, Home, Building, Globe } from 'lucide-react';

const SearchBar = ({ initialValues, onSearch, className = '' }) => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useState({
    search: '',
    location: '',
    type: '',
    category: '',
    minPrice: '',
    maxPrice: '',
    bedrooms: ''
  });

  const [showAdvanced, setShowAdvanced] = useState(false);
  const [locationSuggestions, setLocationSuggestions] = useState([]);

  // Initialize with provided values
  useEffect(() => {
    if (initialValues) {
      setSearchParams(prev => ({ ...prev, ...initialValues }));
    }
  }, [initialValues]);

  // Handle location search
  useEffect(() => {
    if (searchParams.location.length > 2) {
      const timer = setTimeout(() => {
        fetchLocationSuggestions(searchParams.location);
      }, 300);
      return () => clearTimeout(timer);
    } else {
      setLocationSuggestions([]);
    }
  }, [searchParams.location]);

  const fetchLocationSuggestions = async (query) => {
    try {
      // Using OpenStreetMap Nominatim API
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=5`
      );
      const data = await response.json();
      setLocationSuggestions(data);
    } catch (error) {
      console.error('Error fetching location suggestions:', error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setSearchParams(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleLocationSelect = (location) => {
    setSearchParams(prev => ({
      ...prev,
      location: location.display_name
    }));
    setLocationSuggestions([]);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Build query string
    const params = new URLSearchParams();
    Object.entries(searchParams).forEach(([key, value]) => {
      if (value) params.append(key, value);
    });
    
    if (onSearch) {
      onSearch(searchParams);
    } else {
      navigate(`/properties?${params.toString()}`);
    }
  };

  const propertyTypes = [
    { value: '', label: 'Any Type' },
    { value: 'residential', label: 'Residential', icon: <Home size={16} /> },
    { value: 'commercial', label: 'Commercial', icon: <Building size={16} /> },
    { value: 'land', label: 'Land', icon: <Globe size={16} /> },
    { value: 'warehouse', label: 'Warehouse' },
    { value: 'garden', label: 'Garden' }
  ];

  const categories = [
    { value: '', label: 'Any Category' },
    { value: 'rent', label: 'For Rent' },
    { value: 'sale', label: 'For Sale' },
    { value: 'lease', label: 'For Lease' }
  ];

  const bedrooms = [
    { value: '', label: 'Any Bedrooms' },
    { value: '1', label: '1 Bedroom' },
    { value: '2', label: '2 Bedrooms' },
    { value: '3', label: '3 Bedrooms' },
    { value: '4', label: '4+ Bedrooms' }
  ];

  return (
    <form onSubmit={handleSubmit} className={`w-full ${className}`}>
      <div className="bg-white rounded-lg shadow-lg p-4 md:p-6">
        {/* Basic Search */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mb-4">
          {/* Search Input */}
          <div className="md:col-span-4">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                name="search"
                value={searchParams.search}
                onChange={handleInputChange}
                placeholder="Search properties, keywords..."
                className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Location Input */}
          <div className="md:col-span-4 relative">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <MapPin className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                name="location"
                value={searchParams.location}
                onChange={handleInputChange}
                placeholder="Location, city, or neighborhood"
                className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
            
            {/* Location Suggestions */}
            {locationSuggestions.length > 0 && (
              <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                {locationSuggestions.map((location, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => handleLocationSelect(location)}
                    className="block w-full text-left px-4 py-3 hover:bg-gray-100 border-b last:border-b-0"
                  >
                    <div className="font-medium text-gray-900 truncate">
                      {location.display_name}
                    </div>
                    <div className="text-sm text-gray-500">
                      {location.type.charAt(0).toUpperCase() + location.type.slice(1)}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Search Button */}
          <div className="md:col-span-4">
            <button
              type="submit"
              className="w-full bg-primary-600 text-white py-3 px-6 rounded-lg hover:bg-primary-700 transition font-medium flex items-center justify-center"
            >
              <Search className="h-5 w-5 mr-2" />
              Search Properties
            </button>
          </div>
        </div>

        {/* Advanced Search Toggle */}
        <div className="mb-4">
          <button
            type="button"
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="flex items-center text-primary-600 hover:text-primary-700 font-medium"
          >
            <Filter className="h-4 w-4 mr-2" />
            {showAdvanced ? 'Hide Advanced Filters' : 'Show Advanced Filters'}
          </button>
        </div>

        {/* Advanced Search Options */}
        {showAdvanced && (
          <div className="border-t pt-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Property Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Property Type
                </label>
                <select
                  name="type"
                  value={searchParams.type}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  {propertyTypes.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Category */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Category
                </label>
                <select
                  name="category"
                  value={searchParams.category}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  {categories.map((category) => (
                    <option key={category.value} value={category.value}>
                      {category.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Bedrooms */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Bedrooms
                </label>
                <select
                  name="bedrooms"
                  value={searchParams.bedrooms}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  {bedrooms.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Price Range */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Min Price
                  </label>
                  <input
                    type="number"
                    name="minPrice"
                    value={searchParams.minPrice}
                    onChange={handleInputChange}
                    placeholder="Min"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Max Price
                  </label>
                  <input
                    type="number"
                    name="maxPrice"
                    value={searchParams.maxPrice}
                    onChange={handleInputChange}
                    placeholder="Max"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                </div>
              </div>
            </div>

            {/* Additional Filters */}
            <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Reset Filters */}
              <button
                type="button"
                onClick={() => {
                  setSearchParams({
                    search: '',
                    location: '',
                    type: '',
                    category: '',
                    minPrice: '',
                    maxPrice: '',
                    bedrooms: ''
                  });
                }}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
              >
                Clear All Filters
              </button>

              {/* Save Search */}
              <button
                type="button"
                className="px-4 py-2 border border-primary-600 text-primary-600 rounded-lg hover:bg-primary-50 transition"
              >
                Save Search
              </button>

              {/* Map View */}
              <button
                type="button"
                onClick={() => navigate('/properties/map')}
                className="px-4 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-900 transition"
              >
                View on Map
              </button>
            </div>
          </div>
        )}

        {/* Quick Filters */}
        <div className="flex flex-wrap gap-2 mt-4">
          <span className="text-sm text-gray-600 mr-2">Popular:</span>
          {[
            { label: 'Apartments', value: 'apartment' },
            { label: 'Houses', value: 'house' },
            { label: 'Commercial', value: 'commercial' },
            { label: 'For Rent', value: 'rent' },
            { label: 'For Sale', value: 'sale' },
            { label: 'Nairobi', value: 'Nairobi' },
            { label: 'Mombasa', value: 'Mombasa' },
            { label: 'Kampala', value: 'Kampala' }
          ].map((filter) => (
            <button
              key={filter.value}
              type="button"
              onClick={() => {
                if (['rent', 'sale'].includes(filter.value)) {
                  setSearchParams(prev => ({ ...prev, category: filter.value }));
                } else if (['apartment', 'house', 'commercial'].includes(filter.value)) {
                  setSearchParams(prev => ({ ...prev, type: filter.value }));
                } else {
                  setSearchParams(prev => ({ ...prev, location: filter.value }));
                }
              }}
              className="px-3 py-1 bg-gray-100 text-gray-700 text-sm rounded-full hover:bg-gray-200 transition"
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>
    </form>
  );
};

export default SearchBar;