
"use client";

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Bell, ListOrdered, Map, UserCheck } from "lucide-react";
import Link from "next/link";
import { useOrders } from "@/context/order-context";
import { useReminders } from "@/context/reminder-context";
import { useRoute } from "@/context/route-context";
import { format } from "date-fns";
import { useProducts } from "@/context/product-context";
import { useCustomers } from "@/context/customer-context";
import { Skeleton } from '@/components/ui/skeleton';

export default function DashboardPage() {
  const { orders } = useOrders();
  const { reminders } = useReminders();
  const { getTodaysRoute } = useRoute();
  const { products } = useProducts();
  const { customers } = useCustomers();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const todaysRoute = getTodaysRoute();
  const completedStops = todaysRoute.filter(r => r.completed).length;

  const upcomingReminders = reminders.filter(r => !r.isComplete);
  const recentOrders = orders.slice(0, 5);
  
  const getOrderTotal = (orderItems: Map<string, number>) => {
    let total = 0;
    orderItems.forEach((quantity, productId) => {
      const product = products.find(p => p.id === productId);
      if (product) {
        total += product.price * quantity;
      }
    });
    return total;
  };

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
       <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Route</CardTitle>
            <Map className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isClient ? (
                <>
                    <div className="text-2xl font-bold">{completedStops} / {todaysRoute.length}</div>
                    <p className="text-xs text-muted-foreground">stops completed today</p>
                </>
            ) : (
                <>
                    <Skeleton className="h-8 w-20 mb-1" />
                    <Skeleton className="h-4 w-32" />
                </>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Upcoming Reminders</CardTitle>
            <Bell className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
             {isClient ? (
                <>
                    <div className="text-2xl font-bold">{upcomingReminders.length}</div>
                    <p className="text-xs text-muted-foreground">pending reminders</p>
                </>
             ) : (
                <>
                    <Skeleton className="h-8 w-8 mb-1" />
                    <Skeleton className="h-4 w-24" />
                </>
             )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Customers</CardTitle>
            <UserCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
             {isClient ? (
                <>
                    <div className="text-2xl font-bold">{customers.length}</div>
                    <p className="text-xs text-muted-foreground">customers in your list</p>
                </>
            ) : (
                <>
                    <Skeleton className="h-8 w-8 mb-1" />
                    <Skeleton className="h-4 w-28" />
                </>
            )}
          </CardContent>
        </Card>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>Recent Orders</CardTitle>
            <CardDescription>A quick look at your last 5 orders.</CardDescription>
          </CardHeader>
          <CardContent>
            {!isClient && (
                <div className="space-y-4">
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                </div>
            )}
            {isClient && recentOrders.length > 0 ? (
                 <div className="space-y-4">
                {recentOrders.map(order => {
                  const customer = customers.find(c => c.id === order.customerId);
                  return (
                    <div key={order.id} className="flex items-center">
                        <div className="flex-1 space-y-1">
                            <p className="text-sm font-medium leading-none">
                                {customer?.name || 'Unknown Customer'}
                            </p>
                            <p className="text-sm text-muted-foreground">
                                {format(new Date(order.date), "PPP")}
                            </p>
                        </div>
                        <div className="ml-auto font-medium">
                            +R{getOrderTotal(order.items).toFixed(2)}
                        </div>
                    </div>
                  )
                })}
              </div>
            ) : isClient && (
              <p className="text-sm text-muted-foreground">No orders have been placed yet.</p>
            )}
          </CardContent>
        </Card>
         <Card className="lg:col-span-3">
            <CardHeader>
              <CardTitle>Upcoming Reminders</CardTitle>
              <CardDescription>Your next 5 follow-ups.</CardDescription>
            </CardHeader>
            <CardContent>
                {!isClient && (
                    <div className="space-y-4">
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-10 w-full" />
                    </div>
                )}
               {isClient && upcomingReminders.length > 0 ? (
                 <div className="space-y-4">
                    {upcomingReminders.slice(0,5).map(reminder => {
                      const customer = customers.find(c => c.id === reminder.customerId);
                      return (
                        <div key={reminder.id} className="flex items-center">
                            <Bell className="h-4 w-4 mr-4 text-muted-foreground" />
                            <div className="flex-1 space-y-1">
                                <p className="text-sm font-medium leading-none">
                                    {reminder.customerId ? `Follow up with ${customer?.name || 'Unknown'}` : reminder.notes}
                                </p>
                                <p className="text-sm text-muted-foreground">
                                    {format(new Date(reminder.date), "PPP")}
                                </p>
                            </div>
                        </div>
                      )
                    })}
                 </div>
               ) : isClient && (
                <p className="text-sm text-muted-foreground">You have no upcoming reminders.</p>
               )}
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
