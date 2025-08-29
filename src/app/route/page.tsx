
"use client";

import React, { Suspense } from "react";
import CustomerRouteClient from "@/components/customer-route-client";

// This component is now a pure wrapper and doesn't need "use client"
// as the client logic is handled inside CustomerRouteClient
function RoutePage() {
  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <Suspense fallback={<div>Loading...</div>}>
        <CustomerRouteClient />
      </Suspense>
    </div>
  );
}

export default RoutePage;
