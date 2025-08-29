
"use client";

import { useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    LayoutDashboard,
    Users,
    Package,
    Bell,
    Map,
    ShoppingCart,
    Camera,
    Settings,
    MapPin,
    CalendarDays,
    Calculator,
    CalendarCheck2,
} from "lucide-react";
import { MarginCalculator } from "@/components/margin-calculator";


const menuItems = [
  {
    id: "dashboard",
    href: "/",
    label: "Dashboard",
    icon: LayoutDashboard,
  },
  {
    id: "planning",
    href: "/planning",
    label: "Monthly Planning",
    icon: CalendarDays,
  },
  {
    id: "events",
    href: "/events",
    label: "Event Calendar",
    icon: CalendarCheck2,
  },
  {
    id: "route",
    href: "/route",
    label: "Start Call",
    icon: Map,
  },
  {
    id: "orders",
    href: "/orders",
    label: "Orders",
    icon: ShoppingCart,
  },
  {
    id: "customers",
    href: "/customers",
    label: "Customers",
    icon: Users,
  },
  {
    id: "products",
    href: "/products",
    label: "Products",
    icon: Package,
  },
  {
    id: "reminders",
    href: "/reminders",
    label: "Reminders",
    icon: Bell,
  },
  {
    id: "photos",
    href: "/photos",
    label: "Photos",
    icon: Camera,
  },
    {
    id: "calculator",
    href: "#",
    label: "Margin Calculator",
    icon: Calculator,
  },
  {
    id: "settings",
    href: "/settings",
    label: "Settings",
    icon: Settings,
  },
  {
    id: "maps",
    href: "https://www.google.com/maps",
    label: "Google Maps",
    icon: MapPin,
    external: true,
  },
];


export default function MenuPage() {
    const [isCalculatorOpen, setIsCalculatorOpen] = useState(false);

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
       <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Main Menu</h2>
      </div>
       <div className="grid gap-6 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {menuItems.map((item) => {
            if (item.id === 'calculator') {
                return (
                    <div key={item.id} onClick={() => setIsCalculatorOpen(true)}>
                        <Card className="text-center hover:bg-muted/80 hover:shadow-lg transition-all h-full flex flex-col justify-center items-center cursor-pointer">
                            <CardHeader className="p-4 pb-2">
                                <item.icon className="h-12 w-12 mx-auto text-primary" strokeWidth={1.5}/>
                            </CardHeader>
                            <CardContent className="p-4 pt-0">
                                <CardTitle className="text-lg font-medium">{item.label}</CardTitle>
                            </CardContent>
                        </Card>
                    </div>
                )
            }
            return (
                <Link href={item.href} key={item.href} target={item.external ? "_blank" : "_self"}>
                    <Card className="text-center hover:bg-muted/80 hover:shadow-lg transition-all h-full flex flex-col justify-center items-center">
                    <CardHeader className="p-4 pb-2">
                        <item.icon className="h-12 w-12 mx-auto text-primary" strokeWidth={1.5}/>
                    </CardHeader>
                    <CardContent className="p-4 pt-0">
                        <CardTitle className="text-lg font-medium">{item.label}</CardTitle>
                    </CardContent>
                    </Card>
                </Link>
            )
        })}
      </div>
      <MarginCalculator open={isCalculatorOpen} onOpenChange={setIsCalculatorOpen} />
    </div>
  );
}
