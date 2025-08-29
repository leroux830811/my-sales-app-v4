"use client";

import React from 'react';
import GoogleMapEmbed from '@/components/google-map-embed';
import { useCustomers } from '@/context/customer-context';
import type { Customer } from '@/lib/data';

type Location = {
  lat: number;
  lng: number;
  name: string;
}

const parseLocation = (customer: Customer): Location | null => {
    if (!customer.address || !customer.address.startsWith("Pinned Location:")) return null;
    const parts = customer.address.replace("Pinned Location:", "").trim().split(',');
    if (parts.length !== 2) return null;

    const lat = parseFloat(parts[0]);
    const lng = parseFloat(parts[1]);

    if (isNaN(lat) || isNaN(lng)) return null;

    return { lat, lng, name: customer.name };
}


export default function MapPage() {
    const { customers } = useCustomers();
    
    const pinnedCustomerLocations = React.useMemo(() => {
        return customers.map(parseLocation).filter((l): l is Location => l !== null);
    }, [customers]);

    return (
        <div className="h-screen w-screen">
             <GoogleMapEmbed 
                locations={pinnedCustomerLocations} 
                fullscreenControl={true}
                streetViewControl={true}
                mapTypeControl={true}
             />
        </div>
    );
}