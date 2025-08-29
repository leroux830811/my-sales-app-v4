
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
}

function GoogleMapEmbed({ locations }: GoogleMapEmbedProps) {
  const { isLoaded, loadError } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "",
  });

  const mapCenter = locations.length > 0 ? locations[0] : defaultCenter;

  if (loadError) {
    return <div className="flex items-center justify-center h-full text-destructive text-sm">Error loading maps. Check API key.</div>;
  }
  
  if (!process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY) {
     return <div className="flex items-center justify-center h-full text-muted-foreground text-sm">Google Maps API key is not configured.</div>;
  }

  return isLoaded ? (
    <GoogleMap
      mapContainerStyle={containerStyle}
      center={mapCenter}
      zoom={locations.length > 1 ? 6 : 12}
      options={{
        streetViewControl: false,
        mapTypeControl: false,
        fullscreenControl: false,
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
