import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapPin } from 'lucide-react';

// Import marker images
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

// Fix default markers in React Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

const customIcon = new L.Icon({
  iconUrl: 'data:image/svg+xml;base64,' + btoa(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%234F46E5" width="32" height="32">
      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
    </svg>
  `),
  iconSize: [32, 32],
  iconAnchor: [16, 32],
  popupAnchor: [0, -32]
});
const PropertyMap = ({ properties, center, zoom = 13, radius }) => {
  const [mapCenter, setMapCenter] = useState(center || [-1.286389, 36.817223]); // Default to Nairobi
  const [selectedProperty, setSelectedProperty] = useState(null);

  useEffect(() => {
    if (center) {
      setMapCenter(center);
    }
  }, [center]);

  if (!properties || properties.length === 0) {
    return (
      <div className="w-full h-96 rounded-lg bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <MapPin className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500">No properties to display on map</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-96 rounded-lg overflow-hidden shadow-lg">
      <MapContainer
        center={mapCenter}
        zoom={zoom}
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        {/* Radius circle if provided */}
        {radius && (
          <Circle
            center={mapCenter}
            radius={radius * 1000} // Convert km to meters
            pathOptions={{
              color: '#4F46E5',
              fillColor: '#4F46E5',
              fillOpacity: 0.1,
              weight: 2
            }}
          />
        )}
        
        {/* Property markers */}
        {properties.map((property) => (
          <Marker
            key={property._id}
            position={[
              property.location?.coordinates?.[1] || mapCenter[0],
              property.location?.coordinates?.[0] || mapCenter[1]
            ]}
            icon={customIcon}
            eventHandlers={{
              click: () => setSelectedProperty(property)
            }}
          >
            <Popup>
              <div className="p-2">
                <h3 className="font-semibold text-gray-900 mb-2">
                  {property.title}
                </h3>
                <p className="text-sm text-gray-600 mb-2">
                  {property.location?.address}
                </p>
                <p className="text-lg font-bold text-primary-600 mb-3">
                  {new Intl.NumberFormat('en-US', {
                    style: 'currency',
                    currency: property.currency || 'KES'
                  }).format(property.price)}
                </p>
                <div className="flex items-center text-sm text-gray-500 mb-2">
                  {property.specifications?.bedrooms && (
                    <span className="mr-3">
                      🛏 {property.specifications.bedrooms}
                    </span>
                  )}
                  {property.specifications?.bathrooms && (
                    <span>🚿 {property.specifications.bathrooms}</span>
                  )}
                </div>
                <a
                  href={`/properties/${property._id}`}
                  className="block w-full text-center bg-primary-600 text-white py-1 rounded hover:bg-primary-700 transition"
                >
                  View Details
                </a>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};

export default PropertyMap;