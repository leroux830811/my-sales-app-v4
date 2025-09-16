
"use client";

import { useState, useEffect, useMemo, Suspense } from "react";
import { useSearchParams } from 'next/navigation';
import Image from 'next/image';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Button } from "./ui/button";
import { Textarea } from "./ui/textarea";
import { MapPin, StickyNote, Package, PlusCircle, Check, ChevronsUpDown, ShoppingCart, MinusCircle, Search, Camera, Navigation, UserPlus, X, Zap, Undo2, Calculator,Route as RouteIcon, Megaphone, Printer } from "lucide-react";
import type { Customer, Interaction, Product } from "@/lib/data";
import { Separator } from "./ui/separator";
import { useCustomers } from "@/context/customer-context";
import { useInteractions } from "@/context/interaction-context";
import { cn } from "@/lib/utils";
import { format, isToday } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { useProducts } from "@/context/product-context";
import { Input } from "./ui/input";
import { useOrders } from "@/context/order-context";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "./ui/dialog";
import { CameraCapture } from "./camera-capture";
import { usePhotos } from "@/context/photo-context";
import { useReminders } from "@/context/reminder-context";
import { useRoute } from "@/context/route-context";
import { ScrollArea } from "./ui/scroll-area";
import { useStockReturns } from "@/context/stock-return-context";
import { Label } from "./ui/label";
import { Checkbox } from "./ui/checkbox";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { MarginCalculator } from "./margin-calculator";
import { useJsApiLoader } from "@react-google-maps/api";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "./ui/skeleton";


interface CustomerRouteClientProps {
    mode?: 'route' | 'all';
}

function CustomerRouteClientInternal({ mode: initialMode = 'route' }: CustomerRouteClientProps) {
  const searchParams = useSearchParams();
  const initialTab = searchParams.get('tab') || 'interaction';

  const { customers, updateCustomerImage, updateCustomerAddress } = useCustomers();
  const { products } = useProducts();
  const { interactions, addInteraction } = useInteractions();
  const { addOrder } = useOrders();
  const { addPhoto } = usePhotos();
  const { reminders } = useReminders();
  const { getTodaysRoute, markCustomerAsCompleted } = useRoute();
  const { addStockReturn } = useStockReturns();
  const { toast } = useToast();

  const { isLoaded: isGoogleMapsLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "",
    libraries: ["geocoding"],
  });

  const [mode, setMode] = useState(initialMode);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [noteText, setNoteText] = useState("");
  const [competitorNoteText, setCompetitorNoteText] = useState("");
  const [order, setOrder] = useState<Map<string, number>>(new Map());
  const [stockReturnItems, setStockReturnItems] = useState<Map<string, number>>(new Map());
  const [stockReturnReason, setStockReturnReason] = useState("");
  const [productSearch, setProductSearch] = useState("");
  const [checklistProductSearch, setChecklistProductSearch] = useState("");
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [cameraPurpose, setCameraPurpose] = useState<'storefront' | 'interaction' | null>(null);
  const [isClient, setIsClient] = useState(false);
  const [productChecklist, setProductChecklist] = useState<Map<string, boolean>>(new Map());
  
  const [isCalculatorOpen, setIsCalculatorOpen] = useState(false);
  
  useEffect(() => {
    setIsClient(true);
  }, []);
  

  const selectedCustomer = customers && customers.find((c) => c.id === selectedCustomerId);
  
  const todaysRoute = useMemo(() => getTodaysRoute(), [getTodaysRoute]);
  
  const uncompletedRouteCustomers = useMemo(() => {
    if (!isClient) return [];
    const uncompletedCustomerIds = todaysRoute.filter(rc => !rc.completed).map(rc => rc.id);
    return customers.filter(c => uncompletedCustomerIds.includes(c.id));
  }, [customers, todaysRoute, isClient]);

  const customerInteractions = interactions
    .filter(i => i.customerId === selectedCustomerId)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const filteredProducts = products.filter(product =>
    (product.name || "").toLowerCase().includes(productSearch.toLowerCase())
  );
  
  const filteredChecklistProducts = products.filter(product =>
    (product.name || "").toLowerCase().includes(checklistProductSearch.toLowerCase())
  );

  useEffect(() => {
    setSelectedCustomerId(null);
  }, [mode]);

  useEffect(() => {
    if (selectedCustomer) {
      const customerReminders = reminders.filter(r => r.customerId === selectedCustomer.id && !r.isComplete && isToday(new Date(r.date)));
      if(customerReminders.length > 0) {
        toast({
            title: `Reminder for ${selectedCustomer.name}`,
            description: customerReminders.map(r => r.notes).join(', '),
        })
      }
    }
  }, [selectedCustomer, reminders, toast]);

  const handleCustomerChange = (customerId: string) => {
    setSelectedCustomerId(customerId);
    setOrder(new Map()); 
    setStockReturnItems(new Map());
    setStockReturnReason("");

    const customerInteractions = interactions
      .filter(i => i.customerId === customerId && i.notes.includes('*Product Stock Check:*'))
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    const newChecklist = new Map<string, boolean>();
    if (customerInteractions.length > 0) {
        const lastChecklistNote = customerInteractions[0].notes;
        const checklistSection = lastChecklistNote.split('*Product Stock Check:*')[1];
        if(checklistSection) {
            products.forEach(product => {
                if (checklistSection.includes(`- ${product.name}: In Stock`)) {
                    newChecklist.set(product.id, true);
                }
            });
        }
    }
    setProductChecklist(newChecklist);
    setOpen(false);
  };

  const handleInteractionCompletion = () => {
    if (selectedCustomerId && mode === 'route') {
      markCustomerAsCompleted(selectedCustomerId);
      if (uncompletedRouteCustomers.length === 1 && uncompletedRouteCustomers[0].id === selectedCustomerId) {
        setSelectedCustomerId(null);
      }
    }
  }

  const handleSaveNote = (type: Interaction['type'], text: string, setText: (value: string) => void) => {
    if (!selectedCustomerId) {
        toast({ title: "No customer selected", variant: "destructive" });
        return;
    };
    
    let noteToSave = text;
    const checkedProducts = Array.from(productChecklist.entries())
        .filter(([, isChecked]) => isChecked)
        .map(([productId]) => products.find(p => p.id === productId))
        .filter((p): p is Product => p !== undefined);

    if (checkedProducts.length > 0) {
        let checklistText = "\n\n---\n*Product Stock Check:*\n";
        checkedProducts.forEach(product => {
           checklistText += `- ${product.name}: In Stock\n`;
        });
        noteToSave += checklistText;
    }
    
    if (!noteToSave.trim() && checkedProducts.length === 0) {
        toast({ title: "Note is empty", description: "Please write a note or check a product before saving.", variant: "destructive" });
        return;
    }

    addInteraction({
      customerId: selectedCustomerId,
      notes: noteToSave,
      type: type,
    });
    setText("");
    setProductChecklist(new Map());
    toast({ title: "Note Saved", description: `Your ${type === 'Meeting' ? 'interaction' : 'competitor note'} has been logged.` });
    handleInteractionCompletion();
  };
  
  const handleProductChecklistChange = (productId: string, isChecked: boolean) => {
    const newChecklist = new Map(productChecklist);
    newChecklist.set(productId, isChecked);
    setProductChecklist(newChecklist);
  }

  const handleUpdateItemQuantity = (
    productId: string, 
    map: Map<string, number>, 
    setMap: React.Dispatch<React.SetStateAction<Map<string, number>>>,
    change: 'add' | 'remove'
    ) => {
    const newMap = new Map(map);
    const currentQuantity = newMap.get(productId) || 0;
    
    if (change === 'add') {
        newMap.set(productId, currentQuantity + 1);
    } else {
        if (currentQuantity > 1) {
            newMap.set(productId, currentQuantity - 1);
        } else if (currentQuantity === 1) {
            newMap.delete(productId);
        }
    }
    setMap(newMap);
  }

  const handleSendToWhatsApp = () => {
    if (!selectedCustomer) {
        toast({ title: "No customer selected", variant: "destructive" });
        return;
    }
    if (order.size === 0) {
        toast({ title: "Order is empty", description: "Please add products to the order first.", variant: "destructive" });
        return;
    }

    addOrder({
        customerId: selectedCustomer.id,
        items: order,
    });

    const phoneNumber = "27826064648"; // IMPORTANT: Replace with the target WhatsApp number
    let message = `*New Order for ${selectedCustomer.name}*\n\n`;
    order.forEach((quantity, productId) => {
        const product = products.find(p => p.id === productId);
        if(product) {
            message += `- ${product.name} (${product.size}) x${quantity}\n`;
        }
    });
    
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');

    toast({ title: "Order Sent & Saved", description: "The order has been saved and formatted for WhatsApp." });
    setOrder(new Map());
    handleInteractionCompletion();
  };
  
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

  const handlePrintOrder = () => {
    if (!selectedCustomer || order.size === 0) {
        toast({ title: "Cannot Print", description: "Please select a customer and add items to the order.", variant: "destructive"});
        return;
    }

    let printContents = `
        <style>
            body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; line-height: 1.5; }
            h1, h2 { color: #333; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #f2f2f2; }
            .total { font-weight: bold; }
        </style>
        <h1>Order for ${selectedCustomer.name}</h1>
        <p>Date: ${format(new Date(), "PPP")}</p>
        <table>
            <thead>
                <tr>
                    <th>Product</th>
                    <th>Size</th>
                    <th>Quantity</th>
                    <th>Price</th>
                    <th>Total</th>
                </tr>
            </thead>
            <tbody>
    `;

    order.forEach((quantity, productId) => {
        const product = products.find(p => p.id === productId);
        if (product) {
            printContents += `
                <tr>
                    <td>${product.name}</td>
                    <td>${product.size}</td>
                    <td>${quantity}</td>
                    <td>R${product.price.toFixed(2)}</td>
                    <td>R${(product.price * quantity).toFixed(2)}</td>
                </tr>
            `;
        }
    });
    
    const total = getOrderTotal(order);

    printContents += `
            </tbody>
            <tfoot>
                <tr>
                    <td colspan="4" class="total">Grand Total</td>
                    <td class="total">R${total.toFixed(2)}</td>
                </tr>
            </tfoot>
        </table>
    `;

    const printWindow = window.open('', '_blank');
    if (printWindow) {
        printWindow.document.write(printContents);
        printWindow.document.close();
        printWindow.focus();
        printWindow.print();
        printWindow.close();
    } else {
        toast({ title: "Print Failed", description: "Please allow pop-ups for this site.", variant: "destructive"});
    }
  }


  const handleProcessReturn = () => {
     if (!selectedCustomer) {
        toast({ title: "No customer selected", variant: "destructive" });
        return;
    }
    if (stockReturnItems.size === 0) {
        toast({ title: "No items selected", description: "Please add products to the return.", variant: "destructive" });
        return;
    }
    if (!stockReturnReason.trim()) {
        toast({ title: "Reason is missing", description: "Please provide a reason for the return.", variant: "destructive" });
        return;
    }

    addStockReturn({
        customerId: selectedCustomer.id,
        items: stockReturnItems,
        reason: stockReturnReason,
    });

    const phoneNumber = "27826064648"; // IMPORTANT: Replace with the target WhatsApp number
    let message = `*Stock Return for ${selectedCustomer.name}*\n\nReason: ${stockReturnReason}\n\n`;
    stockReturnItems.forEach((quantity, productId) => {
        const product = products.find(p => p.id === productId);
        if(product) {
            message += `- ${product.name} (${product.size}) x${quantity}\n`;
        }
    });
    
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');

    toast({ title: "Return Processed & Saved", description: "The stock return has been saved and formatted for WhatsApp." });
    setStockReturnItems(new Map());
    setStockReturnReason("");
    handleInteractionCompletion();
  }


  const handleSavePhoto = (imageDataUri: string) => {
    if (selectedCustomerId && selectedCustomer) {
        if (cameraPurpose === 'storefront') {
            updateCustomerImage(selectedCustomerId, imageDataUri);
            toast({ title: "Storefront Photo Saved", description: "The photo has been saved for this customer." })
        } else if (cameraPurpose === 'interaction') {
            addPhoto(imageDataUri, `Interaction photo for ${selectedCustomer.name}`);
             toast({ title: "Interaction Photo Saved", description: "The photo has been saved to the general photo gallery." })
        }
    }
    setIsCameraOpen(false);
    setCameraPurpose(null);
  }
  
  const handlePinLocation = () => {
    if (!selectedCustomerId) {
      toast({ title: "No customer selected", variant: "destructive" });
      return;
    }
    if (!navigator.geolocation) {
      toast({ title: "Geolocation not supported", description: "Your browser does not support geolocation.", variant: "destructive" });
      return;
    }
    if (!isGoogleMapsLoaded) {
      toast({ title: "Map not ready", description: "Please wait a moment for the map to load and try again.", variant: "destructive" });
      return;
    }
  
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const latLng = new window.google.maps.LatLng(latitude, longitude);
        const geocoder = new window.google.maps.Geocoder();
  
        geocoder.geocode({ location: latLng }, (results, status) => {
          if (status === "OK") {
            if (results && results[0]) {
              const address = results[0].formatted_address;
              updateCustomerAddress(selectedCustomerId, address);
              toast({ title: "Location Pinned!", description: `Address updated to: ${address}` });
            } else {
              const newAddress = `Pinned Location: ${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;
              updateCustomerAddress(selectedCustomerId, newAddress);
              toast({ title: "Location Pinned!", description: `Could not find address. Saved coordinates instead.` });
            }
          } else {
            console.error("Geocoder failed due to: " + status);
            toast({ title: "Geocoding Failed", description: "Could not retrieve address. Please try again.", variant: "destructive" });
          }
        });
      },
      (error) => {
        console.error("Geolocation error:", error);
        toast({ title: "Could not get location", description: "Please ensure location services are enabled.", variant: "destructive" });
      }
    );
  };
  
  const handleOptimizeRoute = () => {
    const routeCustomersWithAddress = todaysRoute
        .map(rc => customers.find(c => c.id === rc.id))
        .filter((c): c is Customer => !!c && !!c.address);

    if (routeCustomersWithAddress.length < 2) {
        toast({ title: "Not enough customers", description: "Need at least two customers with addresses to optimize a route.", variant: "destructive"});
        return;
    }

    const origin = routeCustomersWithAddress[0].address;
    const destination = routeCustomersWithAddress[routeCustomersWithAddress.length - 1].address;
    const waypoints = routeCustomersWithAddress.slice(1, -1).map(c => encodeURIComponent(c.address)).join('|');

    let mapsUrl = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}&travelmode=driving`;
    if(waypoints) {
      mapsUrl += `&waypoints=${waypoints}`;
    }
    
    window.open(mapsUrl, '_blank');
  };


  if (!isClient) {
    return (
        <div>
            <div className="flex items-center justify-between space-y-2 mb-4">
                <h2 className="text-3xl font-bold tracking-tight">Start Call</h2>
            </div>
            <Card className="mb-6">
                <CardHeader>
                    <Skeleton className="h-8 w-1/2" />
                    <Skeleton className="h-4 w-1/3" />
                </CardHeader>
                <CardContent>
                    <Skeleton className="h-24 w-full" />
                </CardContent>
            </Card>
        </div>
    )
  }

  const renderProductList = (
    map: Map<string, number>,
    setMap: React.Dispatch<React.SetStateAction<Map<string, number>>>
  ) => {
    return (
      <div className="space-y-4 max-h-80 overflow-y-auto pr-2">
        {filteredProducts.map(product => {
            const quantity = map.get(product.id) || 0;
            return (
                <div key={product.id} className="flex justify-between items-center">
                    <div>
                        <p className="font-medium">{product.name}</p>
                        <p className="text-sm text-muted-foreground">R{product.price.toFixed(2)} / {product.size}</p>
                    </div>
                    <div className="flex items-center gap-2">
                        {quantity > 0 && (
                            <>
                                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleUpdateItemQuantity(product.id, map, setMap, 'remove')}><MinusCircle /></Button>
                                <span className="font-bold w-4 text-center">{quantity}</span>
                            </>
                        )}
                        <Button variant="outline" size="icon" className="h-7 w-7" onClick={() => handleUpdateItemQuantity(product.id, map, setMap, 'add')}><PlusCircle /></Button>
                    </div>
                </div>
            )
        })}
         {filteredProducts.length === 0 && <p className="text-muted-foreground text-sm text-center py-4">No products found.</p>}
      </div>
    )
  }

  const callSteps = [
      { id: 'interaction', icon: StickyNote, label: 'Log Interaction' },
      { id: 'promotions', icon: Megaphone, label: 'Present Promotions' },
      { id: 'competitor', icon: Zap, label: 'Log Competitor Activity' },
      { id: 'order', icon: ShoppingCart, label: 'Place Order' },
      { id: 'return', icon: Undo2, label: 'Process Return' },
  ]

  return (
    <div>
      <Dialog open={isCameraOpen} onOpenChange={setIsCameraOpen}>
        <DialogContent className="max-w-3xl">
            <DialogHeader>
                <DialogTitle>{cameraPurpose === 'storefront' ? 'Take Storefront Photo' : 'Take Interaction Photo'}</DialogTitle>
                <DialogDescription>
                    {cameraPurpose === 'storefront' ? "Take a clear photo of the customer's storefront." : 'Capture a photo related to your interaction.'}
                </DialogDescription>
            </DialogHeader>
            <CameraCapture onCapture={handleSavePhoto} />
        </DialogContent>
      </Dialog>
      <MarginCalculator open={isCalculatorOpen} onOpenChange={setIsCalculatorOpen} />
      
      <div className="flex items-center justify-between space-y-2 mb-4">
        <div className="flex items-center gap-4">
            <h2 className="text-3xl font-bold tracking-tight">Start Call</h2>
        </div>
      </div>
       <Card className="mb-6">
        <CardHeader>
           <div className="flex justify-between items-center">
                <div>
                    {mode === 'route' ? (
                        <>
                            <CardTitle>Today's Route ({uncompletedRouteCustomers.length} remaining)</CardTitle>
                            <CardDescription>Select a customer to begin your call.</CardDescription>
                        </>
                    ) : (
                        <>
                            <CardTitle>Log Ad-Hoc Call</CardTitle>
                            <CardDescription>Select any customer from your full list.</CardDescription>
                        </>
                    )}
                </div>
                <div className="flex gap-2">
                    {mode === 'route' && todaysRoute.length > 1 && (
                         <Button variant="outline" onClick={handleOptimizeRoute}>
                            <RouteIcon className="mr-2 h-4 w-4"/> Optimize Route
                         </Button>
                    )}
                     {mode === 'route' ? (
                        <Button variant="secondary" onClick={() => setMode('all')}>Log Ad-hoc Call</Button>
                     ) : (
                         <Button variant="secondary" onClick={() => setMode('route')}>Back to Route</Button>
                     )}
                 </div>
           </div>
        </CardHeader>
        <CardContent>
            {mode === 'route' ? (
                todaysRoute.length > 0 ? (
                    <div className="flex flex-wrap gap-4">
                        {todaysRoute.map(routeCustomer => {
                             const customer = customers.find(c => c.id === routeCustomer.id);
                             if (!customer) return null;
                             return (
                                <TooltipProvider key={customer.id}>
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <div 
                                            className={cn("text-center space-y-2 cursor-pointer", routeCustomer.completed ? 'opacity-50 pointer-events-none' : '')}
                                            onClick={() => !routeCustomer.completed && handleCustomerChange(customer.id)}
                                        >
                                            <Avatar className={cn("h-20 w-20 mx-auto border-4", selectedCustomerId === customer.id ? "border-primary" : "border-transparent", routeCustomer.completed ? 'ring-2 ring-green-500' : '')}>
                                                <AvatarImage src={`https://placehold.co/80x80.png?text=${customer.name.charAt(0)}`} alt={customer.name} />
                                                <AvatarFallback>{customer.name.charAt(0)}</AvatarFallback>
                                            </Avatar>
                                            <p className="text-sm font-medium">{customer.name}</p>
                                        </div>
                                    </TooltipTrigger>
                                    <TooltipContent>
                                        <p>{routeCustomer.completed ? "Completed" : "Pending"}</p>
                                    </TooltipContent>
                                </Tooltip>
                                </TooltipProvider>
                             )
                        })}
                    </div>
                ) : (
                     <p className="text-muted-foreground text-sm">
                        {uncompletedRouteCustomers.length === 0 && todaysRoute.length > 0 ? "Congratulations! You've completed all calls for today." : "No customers planned for today."}
                    </p>
                )
            ) : (
                 <Popover open={open} onOpenChange={setOpen}>
                    <PopoverTrigger asChild>
                    <Button
                        variant="outline"
                        role="combobox"
                        aria-expanded={open}
                        className="w-full justify-between md:w-1/2"
                    >
                        {selectedCustomerId
                        ? customers.find((customer) => customer.id === selectedCustomerId)?.name
                        : "Select any customer..."}
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-full p-0 md:w-[--radix-popover-trigger-width]">
                    <Command>
                        <CommandInput placeholder="Search customer..." />
                        <CommandList>
                        <CommandEmpty>No customer found.</CommandEmpty>
                        <CommandGroup>
                            {customers.map((customer) => (
                            <CommandItem
                                key={customer.id}
                                value={customer.name}
                                onSelect={() => handleCustomerChange(customer.id)}
                            >
                                <Check
                                className={cn(
                                    "mr-2 h-4 w-4",
                                    selectedCustomerId === customer.id ? "opacity-100" : "opacity-0"
                                )}
                                />
                                {customer.name}
                            </CommandItem>
                            ))}
                        </CommandGroup>
                        </CommandList>
                    </Command>
                    </PopoverContent>
                </Popover>
            )}
        </CardContent>
      </Card>
      
      {selectedCustomer && (
        <div className="grid md:grid-cols-3 gap-6">
            <div className="md:col-span-1">
                <Card>
                    <CardHeader className="flex flex-row items-center gap-4">
                        <Avatar className="h-16 w-16">
                            <AvatarImage src={`https://placehold.co/64x64.png?text=${selectedCustomer.name.charAt(0)}`} alt={selectedCustomer.name} />
                            <AvatarFallback>{selectedCustomer.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div>
                            <CardTitle className="text-xl">{selectedCustomer.name}</CardTitle>
                            <CardDescription>{selectedCustomer.contactPerson}</CardDescription>
                            <p className="text-sm text-muted-foreground pt-1">{selectedCustomer.email}</p>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-2">
                        <div className="h-64 bg-muted rounded-md flex items-center justify-center relative">
                            {selectedCustomer.storefrontImage ? (
                                <Image src={selectedCustomer.storefrontImage} alt={`${selectedCustomer.name} storefront`} fill objectFit="cover" className="rounded-md"/>
                            ) : (
                                <p className="text-muted-foreground flex items-center gap-2"><MapPin className="h-4 w-4"/> Storefront Photo</p>
                            )}
                        </div>
                        <p className="text-sm text-muted-foreground flex items-center gap-2 !mb-4">
                            <Navigation className="h-4 w-4"/> 
                            {selectedCustomer.address}
                        </p>
                        
                        <Button className="w-full" onClick={() => { setIsCameraOpen(true); setCameraPurpose('storefront'); }}><Camera className="mr-2 h-4 w-4"/> Take Storefront Photo</Button>
                        
                        <Button className="w-full" variant="outline" onClick={handlePinLocation} disabled={!isGoogleMapsLoaded}><MapPin className="mr-2 h-4 w-4"/> Pin Location</Button>
                    </CardContent>
                </Card>
            </div>
            <div className="md:col-span-2">
                <Card>
                    <CardContent className="p-2 md:p-4">
                         <Tabs defaultValue={initialTab} className="w-full">
                            <TooltipProvider>
                                <TabsList className="grid w-full grid-cols-5 h-20">
                                    {callSteps.map(step => (
                                        <Tooltip key={step.id}>
                                            <TooltipTrigger asChild>
                                                <TabsTrigger value={step.id} className="h-full flex-col gap-2">
                                                    <step.icon className="h-6 w-6" />
                                                </TabsTrigger>
                                            </TooltipTrigger>
                                            <TooltipContent>
                                                <p>{step.label}</p>
                                            </TooltipContent>
                                        </Tooltip>
                                    ))}
                                </TabsList>
                            </TooltipProvider>

                            <div className="mt-4">
                               <TabsContent value="interaction">
                                    <div className="space-y-4">
                                            <Card>
                                                <CardHeader>
                                                    <CardTitle>Interaction Notes</CardTitle>
                                                    <CardDescription>Log general notes and take photos.</CardDescription>
                                                </CardHeader>
                                                <CardContent>
                                                    <Textarea 
                                                        placeholder={`Add a note about ${selectedCustomer.name}...`} 
                                                        className="mb-2"
                                                        value={noteText}
                                                        onChange={(e) => setNoteText(e.target.value)}
                                                    />
                                                    <div className="flex gap-2 mt-2">
                                                        <Button size="sm" onClick={() => handleSaveNote('Meeting', noteText, setNoteText)}>Save & Complete Call</Button>
                                                        <Button size="sm" variant="outline" onClick={() => {setIsCameraOpen(true); setCameraPurpose('interaction');}}>
                                                            <Camera className="mr-2 h-4 w-4"/>
                                                            Add Photo
                                                        </Button>
                                                        <Button size="sm" variant="outline" onClick={() => setIsCalculatorOpen(true)}><Calculator className="mr-2 h-4 w-4"/> Margin Calculator</Button>
                                                    </div>
                                                </CardContent>
                                            </Card>
                                            <Card>
                                                <CardHeader>
                                                    <CardTitle>Product Stock Check</CardTitle>
                                                    <CardDescription>Check the products available on the shelf.</CardDescription>
                                                </CardHeader>
                                                <CardContent>
                                                    <div className="relative mb-2">
                                                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                                                        <Input
                                                            type="search"
                                                            placeholder="Search product list..."
                                                            className="w-full pl-8 h-9"
                                                            value={checklistProductSearch}
                                                            onChange={(e) => setChecklistProductSearch(e.target.value)}
                                                        />
                                                    </div>
                                                    <ScrollArea className="h-40 border rounded-md p-4">
                                                        <div className="space-y-3">
                                                            {filteredChecklistProducts.map(product => (
                                                                    <div key={product.id} className="flex items-center space-x-2">
                                                                    <Checkbox 
                                                                        id={`product-${product.id}`} 
                                                                        checked={productChecklist.get(product.id) || false}
                                                                        onCheckedChange={(checked) => handleProductChecklistChange(product.id, !!checked)}
                                                                    />
                                                                    <Label htmlFor={`product-${product.id}`} className="font-normal cursor-pointer">{product.name} ({product.size})</Label>
                                                                </div>
                                                            ))}
                                                            {filteredChecklistProducts.length === 0 && <p className="text-muted-foreground text-sm text-center py-4">No products found.</p>}
                                                        </div>
                                                    </ScrollArea>
                                                </CardContent>
                                            </Card>
                                            <Card>
                                                <CardHeader>
                                                    <CardTitle>Past Interactions</CardTitle>
                                                </CardHeader>
                                                <CardContent>
                                                    <ScrollArea className="h-40">
                                                        <div className="space-y-4">
                                                            {customerInteractions.filter(i => i.type !== 'Competitor Activity').map(interaction => (
                                                                <div key={interaction.id} className="text-sm">
                                                                    <p className="font-medium">{format(new Date(interaction.date), "PPP")} - {interaction.type}</p>
                                                                    <p className="text-muted-foreground whitespace-pre-wrap pl-2 border-l-2 ml-2 mt-1">{interaction.notes}</p>
                                                                </div>
                                                            ))}
                                                                {customerInteractions.filter(i => i.type !== 'Competitor Activity').length === 0 && <p className="text-muted-foreground text-sm">No past interactions logged.</p>}
                                                        </div>
                                                    </ScrollArea>
                                                </CardContent>
                                            </Card>
                                        </div>
                                </TabsContent>
                                <TabsContent value="promotions">
                                    <Card>
                                        <CardHeader>
                                            <CardTitle>Present Promotions & New Products</CardTitle>
                                            <CardDescription>Use this list to show the customer what's available.</CardDescription>
                                        </CardHeader>
                                        <CardContent>
                                            <ScrollArea className="h-[500px]">
                                                <div className="space-y-4">
                                                    {products.map((product) => (
                                                        <div key={product.id} className="flex items-center gap-4">
                                                            <div className="w-24 h-24 bg-muted rounded-md relative overflow-hidden">
                                                                <Image 
                                                                    src={product.image.startsWith('data:') ? product.image : "https://placehold.co/600x400.png"}
                                                                    alt={product.name || 'Product Image'} 
                                                                    fill
                                                                    className="object-cover"
                                                                />
                                                            </div>
                                                            <div className="flex-1">
                                                                <p className="font-bold">{product.name}</p>
                                                                <p className="text-sm text-muted-foreground">{product.description}</p>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </ScrollArea>
                                        </CardContent>
                                    </Card>
                                </TabsContent>
                                <TabsContent value="competitor">
                                    <Card>
                                        <CardHeader>
                                            <CardTitle>Log Competitor Activity</CardTitle>
                                            <CardDescription>Record any notable actions or promotions from competitors.</CardDescription>
                                        </CardHeader>
                                        <CardContent className="space-y-4">
                                            <Textarea 
                                                placeholder={`Add a note about competitor activity at ${selectedCustomer.name}...`} 
                                                className="mb-2"
                                                value={competitorNoteText}
                                                onChange={(e) => setCompetitorNoteText(e.target.value)}
                                            />
                                            <div className="flex gap-2">
                                                <Button size="sm" onClick={() => handleSaveNote('Competitor Activity', competitorNoteText, setCompetitorNoteText)}>Save Note & Complete Call</Button>
                                            </div>
                                            <Separator className="my-6"/>
                                            <div>
                                                <h3 className="font-semibold mb-4">Past Competitor Activity</h3>
                                                <div className="space-y-4">
                                                    {customerInteractions.filter(i => i.type === 'Competitor Activity').map(interaction => (
                                                        <div key={interaction.id} className="text-sm">
                                                            <p className="font-medium">{format(new Date(interaction.date), "PPP")}</p>
                                                            <p className="text-muted-foreground pl-2 border-l-2 ml-2 mt-1">{interaction.notes}</p>
                                                        </div>
                                                    ))}
                                                        {customerInteractions.filter(i => i.type === 'Competitor Activity').length === 0 && <p className="text-muted-foreground text-sm">No past competitor activity logged.</p>}
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </TabsContent>
                                <TabsContent value="order">
                                    <Card>
                                        <CardHeader>
                                            <CardTitle>Place Order</CardTitle>
                                            <CardDescription>Create a new order for the customer.</CardDescription>
                                        </CardHeader>
                                        <CardContent className="space-y-4">
                                            <div className="relative mb-4">
                                                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                                                <Input
                                                    type="search"
                                                    placeholder="Search products..."
                                                    className="w-full pl-8"
                                                    value={productSearch}
                                                    onChange={(e) => setProductSearch(e.target.value)}
                                                />
                                            </div>
                                            <h3 className="font-semibold mb-4">Product List</h3>
                                            {renderProductList(order, setOrder)}
                                            <Separator className="my-6"/>
                                            <div className="flex gap-2">
                                                <Button className="w-full" onClick={handleSendToWhatsApp} disabled={order.size === 0}>
                                                    <ShoppingCart className="mr-2 h-4 w-4" /> Send to WhatsApp & Save Order
                                                </Button>
                                                <Button className="w-full" variant="outline" onClick={handlePrintOrder} disabled={order.size === 0}>
                                                    <Printer className="mr-2 h-4 w-4" /> Print Order
                                                </Button>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </TabsContent>
                                <TabsContent value="return">
                                    <Card>
                                        <CardHeader>
                                            <CardTitle>Process Return</CardTitle>
                                            <CardDescription>Log any stock returns or credits.</CardDescription>
                                        </CardHeader>
                                        <CardContent className="space-y-4">
                                            <div className="relative mb-4">
                                                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                                                <Input
                                                    type="search"
                                                    placeholder="Search products..."
                                                    className="w-full pl-8"
                                                    value={productSearch}
                                                    onChange={(e) => setProductSearch(e.target.value)}
                                                />
                                            </div>
                                            <h3 className="font-semibold mb-4">Product List</h3>
                                            {renderProductList(stockReturnItems, setStockReturnItems)}
                                            <Separator className="my-6"/>
                                            <div className="space-y-2 mb-4">
                                            <Label htmlFor="return-reason">Reason for Return</Label>
                                            <Input 
                                                id="return-reason" 
                                                placeholder="e.g., Damaged, Expired" 
                                                value={stockReturnReason} 
                                                onChange={(e) => setStockReturnReason(e.target.value)} 
                                            />
                                            </div>
                                            <Button className="w-full" onClick={handleProcessReturn} disabled={stockReturnItems.size === 0}>
                                                <Undo2 className="mr-2 h-4 w-4" /> Process Return & Send Credit
                                            </Button>
                                        </CardContent>
                                    </Card>
                                </TabsContent>
                            </div>
                        </Tabs>
                    </CardContent>
                </Card>
            </div>
        </div>
      )}
       {!selectedCustomer && mode !== 'route' && (
            <Card className="flex items-center justify-center h-96">
                <div className="text-center text-muted-foreground">
                    <p>Select a customer to begin.</p>
                </div>
            </Card>
        )}
    </div>
  );
}

// This wrapper is needed to use useSearchParams in a page that is not a client component
function CustomerRouteClientWrapper() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <CustomerRouteClientInternal />
        </Suspense>
    );
}

export default CustomerRouteClientWrapper;

    