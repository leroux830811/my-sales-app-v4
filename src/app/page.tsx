
"use client";

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Bell, ListOrdered, Map, UserCheck, TrendingUp, CalendarCheck2, User, MapPin } from "lucide-react";
import Link from "next/link";
import { useOrders } from "@/context/order-context";
import { useReminders } from "@/context/reminder-context";
import { useRoute } from "@/context/route-context";
import { format, subDays, startOfDay, isFuture, parseISO } from "date-fns";
import { useProducts } from "@/context/product-context";
import { useCustomers } from "@/context/customer-context";
import { Skeleton } from '@/components/ui/skeleton';
import { Area, AreaChart, ResponsiveContainer, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { useEvents } from '@/context/event-context';
import GoogleMapEmbed from '@/components/google-map-embed';
import type { Customer } from '@/lib/data';
import { AIAssistant } from '@/components/ai-assistant';
import { useInteractions } from '@/context/interaction-context';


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


export default function DashboardPage() {
  const { orders } = useOrders();
  const { reminders } = useReminders();
  const { getTodaysRoute } = useRoute();
  const { products } = useProducts();
  const { customers } = useCustomers();
  const { events } = useEvents();
  const { interactions } = useInteractions();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const todaysRoute = getTodaysRoute();
  const completedStops = todaysRoute.filter(r => r.completed).length;

  const upcomingReminders = reminders.filter(r => !r.isComplete);
  const recentOrders = orders.slice(0, 5);

  const upcomingEvents = events
    .filter(e => isFuture(parseISO(e.date)) || format(parseISO(e.date), 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd'))
    .sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(0,5);
  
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
  
  const chartData = React.useMemo(() => {
    if (!isClient) return [];
    const data: { date: string, total: number }[] = [];
    for (let i = 6; i >= 0; i--) {
        const date = subDays(new Date(), i);
        data.push({
            date: format(date, "EEE"),
            total: 0,
        });
    }

    orders.forEach(order => {
        const orderDate = startOfDay(new Date(order.date));
        const sevenDaysAgo = startOfDay(subDays(new Date(), 6));

        if (orderDate >= sevenDaysAgo) {
            const dayStr = format(orderDate, "EEE");
            const dayData = data.find(d => d.date === dayStr);
            if (dayData) {
                dayData.total += getOrderTotal(order.items);
            }
        }
    });
    return data;
  }, [orders, products, isClient]);
  
  const pinnedCustomerLocations = React.useMemo(() => {
     if (!isClient) return [];
    return customers.map(parseLocation).filter((l): l is Location => l !== null);
  }, [customers, isClient]);


  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
       <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Link href="/route">
            <Card className="hover:bg-muted/50 transition-colors">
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
        </Link>
        <Link href="/events">
            <Card className="hover:bg-muted/50 transition-colors">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Upcoming Events</CardTitle>
                <CalendarCheck2 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                {isClient ? (
                    <>
                        <div className="text-2xl font-bold">{upcomingEvents.length}</div>
                        <p className="text-xs text-muted-foreground">events coming up</p>
                    </>
                ) : (
                    <>
                        <Skeleton className="h-8 w-8 mb-1" />
                        <Skeleton className="h-4 w-24" />
                    </>
                )}
            </CardContent>
            </Card>
        </Link>
        <Link href="/reminders">
            <Card className="hover:bg-muted/50 transition-colors">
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
        </Link>
        <Link href="/customers">
            <Card className="hover:bg-muted/50 transition-colors">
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
        </Link>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
          <Link href="/orders">
            <Card className="cursor-pointer hover:bg-muted/50 transition-colors h-full">
                <CardHeader>
                <CardTitle>Last 7 Days Sales</CardTitle>
                <CardDescription>A summary of your sales performance over the past week.</CardDescription>
                </CardHeader>
                <CardContent>
                {isClient ? (
                    <ChartContainer config={{
                        sales: {
                            label: "Sales",
                            color: "hsl(var(--chart-1))",
                        },
                    }} className="h-[200px] w-full">
                        <AreaChart data={chartData} accessibilityLayer margin={{ left: 12, right: 12 }}>
                            <CartesianGrid vertical={false} />
                            <XAxis
                                dataKey="date"
                                tickLine={false}
                                tickMargin={10}
                                axisLine={false}
                            />
                            <YAxis
                                tickLine={false}
                                axisLine={false}
                                tickMargin={10}
                                tickFormatter={(value) => `R${typeof value === 'number' ? value / 1000 : 0}k`}
                            />
                            <ChartTooltip 
                                cursor={false} 
                                content={<ChartTooltipContent 
                                    formatter={(value) => typeof value === 'number' ? `R${value.toFixed(2)}` : 'N/A'} 
                                    indicator="dot" 
                                />} 
                            />
                            <defs>
                                <linearGradient id="fillSales" x1="0" y1="0" x2="0" y2="1">
                                    <stop
                                    offset="5%"
                                    stopColor="var(--color-sales)"
                                    stopOpacity={0.8}
                                    />
                                    <stop
                                    offset="95%"
                                    stopColor="var(--color-sales)"
                                    stopOpacity={0.1}
                                    />
                                </linearGradient>
                            </defs>
                            <Area dataKey="total" type="natural" fill="url(#fillSales)" stroke="var(--color-sales)" stackId="a" />
                        </AreaChart>
                    </ChartContainer>
                ) : (
                    <Skeleton className="h-[200px] w-full" />
                )}
                </CardContent>
            </Card>
          </Link>
           <AIAssistant 
                customers={customers} 
                orders={orders}
                interactions={interactions}
                products={products}
           />
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3">
        <Link href="/orders" className="xl:col-span-1">
            <Card className="h-full hover:bg-muted/50 transition-colors">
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
        </Link>
        <Link href="/reminders" className="xl:col-span-1">
            <Card className="h-full hover:bg-muted/50 transition-colors">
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
        </Link>
        <Link href="/events" className="xl:col-span-1">
            <Card className="h-full hover:bg-muted/50 transition-colors">
            <CardHeader>
              <CardTitle>Upcoming Events</CardTitle>
              <CardDescription>Your next 5 scheduled events.</CardDescription>
            </CardHeader>
            <CardContent>
                {!isClient && (
                    <div className="space-y-4">
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-10 w-full" />
                    </div>
                )}
               {isClient && upcomingEvents.length > 0 ? (
                 <div className="space-y-4">
                    {upcomingEvents.map(event => {
                      const customer = event.customerId ? customers.find(c => c.id === event.customerId) : null;
                      return (
                        <div key={event.id} className="flex items-start">
                            <CalendarCheck2 className="h-4 w-4 mr-4 mt-1 text-muted-foreground" />
                            <div className="flex-1 space-y-1">
                                <p className="text-sm font-medium leading-none">
                                    {event.title}
                                </p>
                                <p className="text-sm text-muted-foreground">
                                    {format(new Date(event.date), "PPP")}
                                    {event.startTime && ` at ${event.startTime}`}
                                </p>
                                {customer && (
                                     <p className="text-xs text-muted-foreground flex items-center gap-1">
                                        <User className="h-3 w-3" /> {customer.name}
                                    </p>
                                )}
                            </div>
                        </div>
                      )
                    })}
                 </div>
               ) : isClient && (
                <p className="text-sm text-muted-foreground">You have no upcoming events.</p>
               )}
            </CardContent>
            </Card>
        </Link>
        <Link href="/map" target="_blank" className="xl:col-span-3">
            <Card className="cursor-pointer hover:bg-muted/50 transition-colors h-full">
                <CardHeader>
                <CardTitle>Customer Map</CardTitle>
                <CardDescription>A view of your customers with pinned locations.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="h-[200px] w-full bg-muted rounded-md pointer-events-none">
                        {isClient ? (
                            <GoogleMapEmbed locations={pinnedCustomerLocations} />
                        ) : (
                            <Skeleton className="h-[200px] w-full" />
                        )}
                    </div>
                </CardContent>
            </Card>
        </Link>
      </div>
    </div>
  );
}
