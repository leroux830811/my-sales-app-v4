
"use client";

import React from 'react';
import { GoogleMap, useJsApiLoader, MarkerF } from '@react-google-maps/api';

const containerStyle = {
  width: '100%',
  height: '100%',
  borderRadius: '0.5rem',
};

const defaultCenter = {
  lat: -28.4793,
  lng: 24.6727,
};

interface Location {
    lat: number;
    lng: number;
    name: string;
}

interface GoogleMapEmbedProps {
    locations: Location[];
    streetViewControl?: boolean;
    mapTypeControl?: boolean;
    fullscreenControl?: boolean;
}

function GoogleMapEmbed({ 
    locations, 
    streetViewControl = false, 
    mapTypeControl = false,
    fullscreenControl = false
}: GoogleMapEmbedProps) {
  const { isLoaded, loadError } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "",
    libraries: ["geocoding"],
  });

  const bounds = React.useMemo(() => {
    if (locations.length > 1) {
        const newBounds = new window.google.maps.LatLngBounds();
        locations.forEach(loc => newBounds.extend({ lat: loc.lat, lng: loc.lng }));
        return newBounds;
    }
    return undefined;
  }, [locations]);

  const mapCenter = locations.length > 0 ? { lat: locations[0].lat, lng: locations[0].lng } : defaultCenter;

  if (loadError) {
    return <div className="flex items-center justify-center h-full text-destructive text-sm">Error loading maps. Check API key.</div>;
  }
  
  if (!process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY) {
     return <div className="flex items-center justify-center h-full text-muted-foreground text-sm">Google Maps API key is not configured.</div>;
  }

  return isLoaded ? (
    <GoogleMap
      mapContainerStyle={containerStyle}
      center={bounds ? undefined : mapCenter}
      zoom={bounds ? undefined : 12}
      onLoad={map => {
        if (bounds && map) {
            map.fitBounds(bounds, 50); // 50px padding
        }
      }}
      options={{
        streetViewControl,
        mapTypeControl,
        fullscreenControl,
        zoomControl: true,
      }}
    >
      {locations.map((location, index) => (
        <MarkerF 
            key={index} 
            position={{ lat: location.lat, lng: location.lng }}
            title={location.name}
        />
      ))}
    </GoogleMap>
  ) : <div className="flex items-center justify-center h-full text-muted-foreground text-sm">Loading Map...</div>
}

export default React.memo(GoogleMapEmbed);
