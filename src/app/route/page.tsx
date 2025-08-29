
"use client";

import React, { Suspense } from "react";
import CustomerRouteClientWrapper from "@/components/customer-route-client";

function RoutePage() {
  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <Suspense fallback={<div>Loading...</div>}>
        <CustomerRouteClientWrapper />
      </Suspense>
    </div>
  );
}

export default RoutePage;
