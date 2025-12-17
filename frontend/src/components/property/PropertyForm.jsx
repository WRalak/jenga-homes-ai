import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import axios from 'axios';
import { 
  Upload, 
  MapPin, 
  DollarSign, 
  Home, 
  Bed, 
  Bath, 
  Square,
  Zap,
  Globe,
  Save,
  X
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const PropertyForm = ({ property, onSuccess, onCancel }) => {
  const { user } = useAuth();
  const [images, setImages] = useState([]);
  const [previewImages, setPreviewImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [aiOptimizing, setAiOptimizing] = useState(false);
  const [locationSearch, setLocationSearch] = useState('');
  const [locationSuggestions, setLocationSuggestions] = useState([]);

  const { register, handleSubmit, formState: { errors }, setValue, watch } = useForm({
    defaultValues: property || {
      type: 'residential',
      category: 'rent',
      currency: 'KES',
      country: user?.country || 'Kenya'
    }
  });

  const selectedType = watch('type');

  // Handle image upload
  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    const newImages = [...images];
    const newPreviews = [...previewImages];

    files.forEach(file => {
      if (file.size > 5 * 1024 * 1024) {
        alert('File size must be less than 5MB');
        return;
      }

      newImages.push(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        newPreviews.push(reader.result);
        setPreviewImages([...newPreviews]);
      };
      reader.readAsDataURL(file);
    });

    setImages(newImages);
  };

  // Remove image
  const removeImage = (index) => {
    const newImages = [...images];
    const newPreviews = [...previewImages];
    
    newImages.splice(index, 1);
    newPreviews.splice(index, 1);
    
    setImages(newImages);
    setPreviewImages(newPreviews);
  };

  // AI optimization
  const handleAIOptimize = async () => {
    const title = watch('title');
    const description = watch('description');
    
    if (!title || !description) {
      alert('Please enter title and description first');
      return;
    }

    setAiOptimizing(true);
    try {
      const response = await axios.post('/api/ai/optimize', {
        title,
        description,
        type: watch('type'),
        category: watch('category'),
        location: watch('location.address')
      });

      const { title: optimizedTitle, description: optimizedDescription, keywords } = response.data.data;
      
      setValue('title', optimizedTitle);
      setValue('description', optimizedDescription);
      
      if (keywords && keywords.length > 0) {
        setValue('keywords', keywords.join(','));
      }

    } catch (error) {
      console.error('AI optimization failed:', error);
    } finally {
      setAiOptimizing(false);
    }
  };

  // Location search
  const handleLocationSearch = async (query) => {
    setLocationSearch(query);
    
    if (query.length > 2) {
      try {
        // Using OpenStreetMap Nominatim API
        const response = await axios.get(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=5`
        );
        
        setLocationSuggestions(response.data);
      } catch (error) {
        console.error('Location search error:', error);
      }
    } else {
      setLocationSuggestions([]);
    }
  };

  const selectLocation = (location) => {
    setValue('location.address', location.display_name);
    setValue('location.coordinates', [parseFloat(location.lon), parseFloat(location.lat)]);
    setValue('location.city', location.address?.city || location.address?.town || '');
    setLocationSearch(location.display_name);
    setLocationSuggestions([]);
  };

  // Form submission
  const onSubmit = async (data) => {
    setLoading(true);
    
    try {
      const formData = new FormData();
      
      // Append form data
      Object.keys(data).forEach(key => {
        if (key === 'location' && typeof data[key] === 'object') {
          formData.append(key, JSON.stringify(data[key]));
        } else if (key === 'specifications' && typeof data[key] === 'object') {
          formData.append(key, JSON.stringify(data[key]));
        } else if (key === 'amenities' && Array.isArray(data[key])) {
          formData.append(key, JSON.stringify(data[key]));
        } else {
          formData.append(key, data[key]);
        }
      });

      // Append images
      images.forEach((image, index) => {
        formData.append('images', image);
      });

      // Append AI optimization flag
      formData.append('aiOptimize', aiOptimizing ? 'true' : 'false');

      let response;
      if (property) {
        response = await axios.put(`/api/properties/${property._id}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      } else {
        response = await axios.post('/api/properties', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      }

      if (onSuccess) {
        onSuccess(response.data.data);
      }
    } catch (error) {
      console.error('Error saving property:', error);
      alert(error.response?.data?.message || 'Failed to save property');
    } finally {
      setLoading(false);
    }
  };

  // Property type configurations
  const propertyTypes = {
    residential: [
      { value: 'apartment', label: 'Apartment' },
      { value: 'house', label: 'House' },
      { value: 'townhouse', label: 'Townhouse' },
      { value: 'condo', label: 'Condominium' },
      { value: 'villa', label: 'Villa' },
      { value: 'cottage', label: 'Cottage' }
    ],
    commercial: [
      { value: 'office', label: 'Office Space' },
      { value: 'retail', label: 'Retail Shop' },
      { value: 'warehouse', label: 'Warehouse' },
      { value: 'industrial', label: 'Industrial' },
      { value: 'hotel', label: 'Hotel' },
      { value: 'restaurant', label: 'Restaurant' }
    ],
    land: [
      { value: 'residential-land', label: 'Residential Land' },
      { value: 'commercial-land', label: 'Commercial Land' },
      { value: 'agricultural', label: 'Agricultural Land' },
      { value: 'plot', label: 'Plot' }
    ]
  };

  const amenities = [
    { value: 'swimming-pool', label: 'Swimming Pool' },
    { value: 'gym', label: 'Gym' },
    { value: 'parking', label: 'Parking' },
    { value: 'security', label: 'Security' },
    { value: 'garden', label: 'Garden' },
    { value: 'wifi', label: 'WiFi' },
    { value: 'air-conditioning', label: 'Air Conditioning' },
    { value: 'elevator', label: 'Elevator' },
    { value: 'laundry', label: 'Laundry' },
    { value: 'generator', label: 'Generator' },
    { value: 'water-heater', label: 'Water Heater' },
    { value: 'furnished', label: 'Furnished' },
    { value: 'pet-friendly', label: 'Pet Friendly' }
  ];

  return (
    <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">
          {property ? 'Edit Property' : 'List New Property'}
        </h2>
        {onCancel && (
          <button
            onClick={onCancel}
            className="p-2 text-gray-500 hover:text-gray-700"
          >
            <X size={24} />
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Basic Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Property Type
            </label>
            <select
              {...register('type', { required: 'Property type is required' })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="">Select Type</option>
              <option value="residential">Residential</option>
              <option value="commercial">Commercial</option>
              <option value="land">Land</option>
              <option value="warehouse">Warehouse</option>
              <option value="garden">Garden</option>
            </select>
            {errors.type && (
              <p className="mt-1 text-sm text-red-600">{errors.type.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Category
            </label>
            <select
              {...register('category', { required: 'Category is required' })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="rent">For Rent</option>
              <option value="sale">For Sale</option>
              <option value="lease">For Lease</option>
            </select>
          </div>
        </div>

        {/* Title & Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Title *
          </label>
          <input
            type="text"
            {...register('title', { 
              required: 'Title is required',
              minLength: { value: 10, message: 'Title must be at least 10 characters' }
            })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
            placeholder="e.g., Modern 3-Bedroom Apartment in Kilimani"
          />
          {errors.title && (
            <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>
          )}
        </div>

        <div>
          <div className="flex justify-between items-center mb-2">
            <label className="block text-sm font-medium text-gray-700">
              Description *
            </label>
            <button
              type="button"
              onClick={handleAIOptimize}
              disabled={aiOptimizing}
              className="flex items-center text-sm text-primary-600 hover:text-primary-700"
            >
              <Zap size={16} className="mr-1" />
              {aiOptimizing ? 'Optimizing...' : 'AI Optimize'}
            </button>
          </div>
          <textarea
            {...register('description', { 
              required: 'Description is required',
              minLength: { value: 50, message: 'Description must be at least 50 characters' }
            })}
            rows={6}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
            placeholder="Describe your property in detail..."
          />
          {errors.description && (
            <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
          )}
        </div>

        {/* Price & Currency */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Price *
            </label>
            <div className="flex">
              <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-gray-300 bg-gray-50 text-gray-500">
                <DollarSign size={16} />
              </span>
              <input
                type="number"
                {...register('price', { 
                  required: 'Price is required',
                  min: { value: 0, message: 'Price must be positive' }
                })}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-r-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="e.g., 50000"
              />
            </div>
            {errors.price && (
              <p className="mt-1 text-sm text-red-600">{errors.price.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Currency
            </label>
            <select
              {...register('currency')}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="KES">KES (Kenyan Shilling)</option>
              <option value="USD">USD (US Dollar)</option>
              <option value="UGX">UGX (Ugandan Shilling)</option>
              <option value="TZS">TZS (Tanzanian Shilling)</option>
            </select>
          </div>
        </div>

        {/* Location */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Location *
          </label>
          <div className="relative">
            <div className="flex">
              <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-gray-300 bg-gray-50 text-gray-500">
                <MapPin size={16} />
              </span>
              <input
                type="text"
                value={locationSearch}
                onChange={(e) => handleLocationSearch(e.target.value)}
                onFocus={() => setLocationSuggestions([])}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-r-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="Search for location..."
              />
            </div>
            
            {locationSuggestions.length > 0 && (
              <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg">
                {locationSuggestions.map((location, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => selectLocation(location)}
                    className="block w-full text-left px-4 py-2 hover:bg-gray-100 border-b last:border-b-0"
                  >
                    <div className="font-medium">{location.display_name}</div>
                    <div className="text-sm text-gray-500">
                      {location.type.charAt(0).toUpperCase() + location.type.slice(1)}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
          <input
            type="hidden"
            {...register('location.address', { required: 'Location is required' })}
          />
          {errors.location?.address && (
            <p className="mt-1 text-sm text-red-600">{errors.location.address.message}</p>
          )}
        </div>

        {/* Specifications */}
        <div className="bg-gray-50 p-4 rounded-lg">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Specifications</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Bed size={16} className="inline mr-1" /> Bedrooms
              </label>
              <input
                type="number"
                min="0"
                {...register('specifications.bedrooms')}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Bath size={16} className="inline mr-1" /> Bathrooms
              </label>
              <input
                type="number"
                min="0"
                {...register('specifications.bathrooms')}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Square size={16} className="inline mr-1" /> Square Feet
              </label>
              <input
                type="number"
                min="0"
                {...register('specifications.squareFeet')}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Home size={16} className="inline mr-1" /> Year Built
              </label>
              <input
                type="number"
                min="1800"
                max={new Date().getFullYear()}
                {...register('specifications.yearBuilt')}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
          </div>
        </div>

        {/* Amenities */}
        <div>
          <h3 className="text-lg font-medium text-gray-900 mb-4">Amenities</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {amenities.map((amenity) => (
              <label key={amenity.value} className="flex items-center">
                <input
                  type="checkbox"
                  value={amenity.value}
                  {...register('amenities')}
                  className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                />
                <span className="ml-2 text-sm text-gray-700">{amenity.label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Images */}
        <div>
          <h3 className="text-lg font-medium text-gray-900 mb-4">Images</h3>
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
            <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-sm text-gray-600 mb-4">
              Upload property images (Max 10 images, 5MB each)
            </p>
            <input
              type="file"
              multiple
              accept="image/*"
              onChange={handleImageUpload}
              className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100"
            />
          </div>

          {/* Image Previews */}
          {previewImages.length > 0 && (
            <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
              {previewImages.map((preview, index) => (
                <div key={index} className="relative">
                  <img
                    src={preview}
                    alt={`Preview ${index + 1}`}
                    className="w-full h-32 object-cover rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={() => removeImage(index)}
                    className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full hover:bg-red-600"
                  >
                    <X size={16} />
                  </button>
                  {index === 0 && (
                    <span className="absolute bottom-2 left-2 bg-primary-600 text-white px-2 py-1 text-xs rounded">
                      Primary
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Form Actions */}
        <div className="flex justify-end space-x-4 pt-6 border-t">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="px-6 py-2 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition"
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            disabled={loading}
            className="flex items-center px-6 py-2 bg-primary-600 text-white font-medium rounded-lg hover:bg-primary-700 transition disabled:opacity-50"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Saving...
              </>
            ) : (
              <>
                <Save size={20} className="mr-2" />
                {property ? 'Update Property' : 'List Property'}
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default PropertyForm;