
"use client";

import React, { Suspense } from "react";
import CustomerRouteClient from "@/components/customer-route-client";

// This component is now a pure wrapper and doesn't need "use client"
// as the client logic is handled inside CustomerRouteClientWrapper
function RoutePage() {
  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <Suspense fallback={<div>Loading...</div>}>
        <CustomerRouteClient />
      </Suspense>
    </div>
  );
}

// This new wrapper will correctly handle the client-side searchParams
function CustomerRouteClientWrapper() {
  return <CustomerRouteClient mode="route" />;
}

export default RoutePage;
