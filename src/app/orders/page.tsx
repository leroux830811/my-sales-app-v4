
"use client";

import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useOrders } from '@/context/order-context';
import { useCustomers } from '@/context/customer-context';
import { useProducts } from '@/context/product-context';
import { format } from 'date-fns';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { PlusCircle, ShoppingCart, Search, ChevronsUpDown, Check, MinusCircle, History, Package } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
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
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import type { Product } from '@/lib/data';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { User } from 'lucide-react';

export default function OrdersPage() {
  const { orders, addOrder } = useOrders();
  const { customers } = useCustomers();
  const { products } = useProducts();
  const { toast } = useToast();

  const [isOrderDialogOpen, setIsOrderDialogOpen] = useState(false);
  const [isCustomerPopoverOpen, setIsCustomerPopoverOpen] = useState(false);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [currentOrder, setCurrentOrder] = useState<Map<string, number>>(new Map());
  const [productSearch, setProductSearch] = useState("");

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
  
  const lastOrderForCustomer = useMemo(() => {
    if (!selectedCustomerId) return null;
    return orders
      .filter(o => o.customerId === selectedCustomerId)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];
  }, [selectedCustomerId, orders]);

  const handleUpdateItemQuantity = (productId: string, change: 'add' | 'remove') => {
    const newOrder = new Map(currentOrder);
    const currentQuantity = newOrder.get(productId) || 0;
    
    if (change === 'add') {
      newOrder.set(productId, currentQuantity + 1);
    } else {
      if (currentQuantity > 1) {
        newOrder.set(productId, currentQuantity - 1);
      } else if (currentQuantity === 1) {
        newOrder.delete(productId);
      }
    }
    setCurrentOrder(newOrder);
  };

  const handleSendToWhatsApp = () => {
    if (!selectedCustomerId) {
        toast({ title: "No customer selected", variant: "destructive" });
        return;
    }
    if (currentOrder.size === 0) {
        toast({ title: "Order is empty", description: "Please add products to the order first.", variant: "destructive" });
        return;
    }

    const customer = customers.find(c => c.id === selectedCustomerId);
    if (!customer) {
       toast({ title: "Invalid customer selected", variant: "destructive" });
       return;
    }

    addOrder({
        customerId: selectedCustomerId,
        items: currentOrder,
    });

    const phoneNumber = "27826064648"; // IMPORTANT: Replace with the target WhatsApp number
    let message = `*New Order for ${customer.name}*\n\n`;
    currentOrder.forEach((quantity, productId) => {
        const product = products.find(p => p.id === productId);
        if(product) {
            message += `- ${product.name} (${product.size}) x${quantity}\n`;
        }
    });
    
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');

    toast({ title: "Order Sent & Saved", description: "The order has been saved and formatted for WhatsApp." });
    setCurrentOrder(new Map());
    setSelectedCustomerId(null);
    setIsOrderDialogOpen(false);
  };

  const filteredProducts = products.filter(product =>
    (product.name || "").toLowerCase().includes(productSearch.toLowerCase())
  );
  
  const selectedCustomer = customers.find(c => c.id === selectedCustomerId);
  const totalItemsInCart = Array.from(currentOrder.values()).reduce((acc, quantity) => acc + quantity, 0);

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Order History</h2>
        <Dialog open={isOrderDialogOpen} onOpenChange={(isOpen) => {
          setIsOrderDialogOpen(isOpen);
          if (!isOpen) {
            setSelectedCustomerId(null);
            setCurrentOrder(new Map());
            setProductSearch("");
          }
        }}>
          <DialogTrigger asChild>
             <Button>
              <PlusCircle className="mr-2 h-4 w-4" />
              Place Order
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl h-[90vh] flex flex-col p-0">
            <DialogHeader className="p-6 pb-2">
              <DialogTitle>Place a New Order</DialogTitle>
              <DialogDescription>Select a customer and add products to create a new order.</DialogDescription>
            </DialogHeader>

            <div className='px-6'>
                <h3 className="font-semibold text-sm mb-2">Customer</h3>
                <Popover open={isCustomerPopoverOpen} onOpenChange={setIsCustomerPopoverOpen}>
                  <PopoverTrigger asChild>
                    <Button variant="outline" role="combobox" className="w-full justify-between">
                      {selectedCustomerId ? customers.find(c => c.id === selectedCustomerId)?.name : "Select customer..."}
                      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                     <Command>
                        <CommandInput placeholder="Search customer..." />
                        <CommandList>
                            <CommandEmpty>No customer found.</CommandEmpty>
                            <CommandGroup>
                                {customers.map(customer => (
                                <CommandItem
                                    key={customer.id}
                                    value={customer.name}
                                    onSelect={() => {
                                        setSelectedCustomerId(customer.id);
                                        setIsCustomerPopoverOpen(false);
                                    }}
                                >
                                    <Check className={cn("mr-2 h-4 w-4", selectedCustomerId === customer.id ? "opacity-100" : "opacity-0")}/>
                                    {customer.name}
                                </CommandItem>
                                ))}
                            </CommandGroup>
                        </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
            </div>
            
            <Tabs defaultValue="products" className="flex-1 flex flex-col min-h-0">
                <TabsList className="grid w-full grid-cols-2 mx-auto max-w-sm">
                    <TabsTrigger value="products">
                        <Package className='mr-2'/> Products
                    </TabsTrigger>
                    <TabsTrigger value="summary">
                        <ShoppingCart className='mr-2'/> Summary 
                        {totalItemsInCart > 0 && <Badge className="ml-2">{totalItemsInCart}</Badge>}
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="products" className="flex-1 flex flex-col min-h-0 mt-0">
                    <div className='p-6 pt-4 flex flex-col gap-4 flex-1 min-h-0'>
                        {lastOrderForCustomer && (
                            <Card className='bg-muted/50'>
                               <CardHeader className='pb-2 pt-3'>
                                    <CardTitle className='text-sm flex items-center gap-2'><History className='h-4 w-4'/> Last Order</CardTitle>
                                    <CardDescription className="text-xs">{format(new Date(lastOrderForCustomer.date), 'PPP')}</CardDescription>
                               </CardHeader>
                                <CardContent className="pb-3">
                                    <Button className='w-full h-8' variant='secondary' onClick={() => setCurrentOrder(new Map(lastOrderForCustomer.items))}>Use as Template</Button>
                                </CardContent>
                            </Card>
                        )}
                        <div className="relative">
                            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input
                                type="search"
                                placeholder="Search products..."
                                className="w-full pl-8"
                                value={productSearch}
                                onChange={(e) => setProductSearch(e.target.value)}
                            />
                        </div>
                        <ScrollArea className="flex-1 pr-2 -mr-2">
                          <div className="space-y-4">
                              {filteredProducts.map(product => {
                                  const quantity = currentOrder.get(product.id) || 0;
                                  return (
                                      <div key={product.id} className="flex justify-between items-center">
                                          <div>
                                              <p className="font-medium">{product.name}</p>
                                              <p className="text-sm text-muted-foreground">R{product.price.toFixed(2)} / {product.size}</p>
                                          </div>
                                          <div className="flex items-center gap-2">
                                              {quantity > 0 && (
                                                  <>
                                                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleUpdateItemQuantity(product.id, 'remove')}><MinusCircle /></Button>
                                                      <span className="font-bold w-4 text-center">{quantity}</span>
                                                  </>
                                              )}
                                              <Button variant="outline" size="icon" className="h-7 w-7" onClick={() => handleUpdateItemQuantity(product.id, 'add')}><PlusCircle /></Button>
                                          </div>
                                      </div>
                                  )
                              })}
                              {filteredProducts.length === 0 && <p className="text-muted-foreground text-sm text-center py-4">No products found.</p>}
                          </div>
                        </ScrollArea>
                    </div>
                </TabsContent>

                <TabsContent value="summary" className="flex-1 overflow-hidden mt-0">
                    <div className='bg-muted/50 h-full p-6 flex flex-col'>
                        <h3 className="font-semibold text-lg mb-4">Current Order Summary</h3>
                        {selectedCustomer && (
                            <div className='mb-4 p-3 rounded-md bg-background'>
                                <p className="text-sm font-medium flex items-center gap-2"><User className="h-4 w-4"/> Customer:</p>
                                <p className="text-muted-foreground">{selectedCustomer.name}</p>
                            </div>
                        )}
                        <ScrollArea className="flex-1 pr-2 bg-background rounded-md p-3">
                          <div className="space-y-2">
                              {Array.from(currentOrder.entries()).map(([productId, quantity]) => {
                                const product = products.find(p => p.id === productId);
                                if (!product) return null;
                                return (
                                    <div key={productId} className="flex justify-between items-center text-sm">
                                        <p>{product.name} <span className="text-muted-foreground">x{quantity}</span></p>
                                        <p className="font-medium">R{(product.price * quantity).toFixed(2)}</p>
                                    </div>
                                )
                              })}
                              {currentOrder.size === 0 && <p className="text-sm text-muted-foreground text-center pt-10">Your order is empty.</p>}
                          </div>
                        </ScrollArea>
                         <Separator className='my-4' />
                         <div className='flex justify-between items-center text-xl font-bold mt-auto'>
                             <p>Total:</p>
                             <p>R{getOrderTotal(currentOrder).toFixed(2)}</p>
                         </div>
                    </div>
                </TabsContent>

            </Tabs>
           
            <DialogFooter className="p-6 pt-2 mt-auto">
              <Button onClick={handleSendToWhatsApp} disabled={currentOrder.size === 0 || !selectedCustomerId} className="w-full">
                <ShoppingCart className="mr-2 h-4 w-4" /> Send to WhatsApp & Save Order
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {orders.length === 0 ? (
        <Card>
            <CardContent className="pt-6">
                <div className="text-center text-muted-foreground py-12">
                    <p>You haven't placed any orders yet.</p>
                </div>
            </CardContent>
        </Card>
      ) : (
        <>
        {/* Mobile View */}
        <div className="md:hidden space-y-3">
          {orders.map(order => {
            const customer = customers.find(c => c.id === order.customerId);
            return (
              <Card key={order.id}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base flex justify-between">
                    <span>{customer?.name || 'Unknown Customer'}</span>
                    <span className="font-mono text-sm text-muted-foreground">#{order.id.slice(-6)}</span>
                  </CardTitle>
                  <CardDescription>{format(new Date(order.date), "PPP")}</CardDescription>
                </CardHeader>
                <CardContent>
                   <div className='flex flex-wrap gap-1 mb-3'>
                      {Array.from(order.items.entries()).map(([productId, quantity]) => {
                        const product = products.find(p => p.id === productId);
                        return (
                          <Badge key={productId} variant="secondary">
                            {product?.name || 'Unknown Product'} x {quantity}
                          </Badge>
                        );
                      })}
                    </div>
                  <div className="text-right font-bold text-lg">R{getOrderTotal(order.items).toFixed(2)}</div>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {/* Desktop View */}
        <Card className="hidden md:block">
          <CardContent className="pt-6">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order ID</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Items</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.map(order => {
                  const customer = customers.find(c => c.id === order.customerId);
                  return (
                    <TableRow key={order.id}>
                      <TableCell className="font-mono text-sm">#{order.id.slice(-6)}</TableCell>
                      <TableCell>{customer?.name || 'Unknown Customer'}</TableCell>
                      <TableCell>{format(new Date(order.date), "PPP")}</TableCell>
                      <TableCell>
                        <div className='flex flex-wrap gap-1'>
                          {Array.from(order.items.entries()).map(([productId, quantity]) => {
                            const product = products.find(p => p.id === productId);
                            return (
                              <Badge key={productId} variant="secondary">
                                {product?.name || 'Unknown Product'} x {quantity}
                              </Badge>
                            );
                          })}
                        </div>
                      </TableCell>
                      <TableCell className="text-right font-medium">R{getOrderTotal(order.items).toFixed(2)}</TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
        </>
      )}
    </div>
  );
}
