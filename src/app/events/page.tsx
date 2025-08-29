
"use client";

import React, { useState, useEffect } from 'react';
import { Calendar } from "@/components/ui/calendar";
import { useEvents } from '@/context/event-context';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PlusCircle, Calendar as CalendarIcon, Trash2, Tag, Info, Clock, User, Check, ChevronsUpDown } from 'lucide-react';
import { format, isSameDay } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import type { AppEvent } from '@/lib/data';
import { useCustomers } from '@/context/customer-context';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Skeleton } from '@/components/ui/skeleton';


export default function EventsPage() {
    const { events, addEvent, deleteEvent } = useEvents();
    const { customers } = useCustomers();
    const { toast } = useToast();
    const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isClient, setIsClient] = useState(false);

    useEffect(() => {
      setIsClient(true);
    }, []);

    // New Event State
    const [eventTitle, setEventTitle] = useState("");
    const [eventDescription, setEventDescription] = useState("");
    const [eventDate, setEventDate] = useState<Date | undefined>(new Date());
    const [eventType, setEventType] = useState<AppEvent['type']>('Tasting');
    const [eventStartTime, setEventStartTime] = useState("");
    const [eventEndTime, setEventEndTime] = useState("");
    const [selectedCustomerId, setSelectedCustomerId] = useState<string | undefined>(undefined);
    const [isCustomerPopoverOpen, setIsCustomerPopoverOpen] = useState(false);

    const resetDialog = () => {
        setEventTitle("");
        setEventDescription("");
        setEventDate(new Date());
        setEventType('Tasting');
        setEventStartTime("");
        setEventEndTime("");
        setSelectedCustomerId(undefined);
        setIsDialogOpen(false);
    }

    const handleSaveEvent = () => {
        if (!eventTitle.trim() || !eventDate) {
            toast({ title: "Missing Information", description: "Please provide a title and date for the event.", variant: "destructive" });
            return;
        }

        addEvent({
            date: eventDate.toISOString(),
            title: eventTitle,
            description: eventDescription,
            type: eventType,
            customerId: selectedCustomerId,
            startTime: eventStartTime,
            endTime: eventEndTime,
        });
        toast({ title: "Event Saved!", description: "Your new event has been added to the calendar." });
        resetDialog();
    };

    const eventsForSelectedDay = selectedDate && isClient ? events.filter(e => isSameDay(new Date(e.date), selectedDate)) : [];

    const getEventTypeStyles = (type: AppEvent['type']) => {
        switch (type) {
            case 'Tasting': return 'bg-blue-100 border-blue-500 text-blue-800';
            case 'Promotion': return 'bg-green-100 border-green-500 text-green-800';
            case 'Meeting': return 'bg-purple-100 border-purple-500 text-purple-800';
            case 'Other': return 'bg-gray-100 border-gray-500 text-gray-800';
            default: return 'bg-gray-100 border-gray-500 text-gray-800';
        }
    }

    if (!isClient) {
        return (
            <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
                <div className="flex items-center justify-between space-y-2">
                    <Skeleton className="h-10 w-64" />
                    <Skeleton className="h-10 w-32" />
                </div>
                <Card className="h-full">
                    <CardContent className="flex flex-col md:flex-row gap-6 p-4">
                        <div className="flex-1 md:border-r md:pr-6">
                            <Skeleton className="h-[300px] w-full" />
                        </div>
                        <div className="md:w-2/3 flex-1 flex flex-col">
                            <Skeleton className="h-8 w-1/2 mb-4" />
                            <div className="space-y-4">
                                <Skeleton className="h-24 w-full" />
                                <Skeleton className="h-24 w-full" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
            <div className="flex items-center justify-between space-y-2">
                <h2 className="text-3xl font-bold tracking-tight">Event Calendar</h2>
                <Dialog open={isDialogOpen} onOpenChange={(isOpen) => {
                    if (!isOpen) resetDialog();
                    else setIsDialogOpen(true);
                }}>
                    <DialogTrigger asChild>
                        <Button>
                            <PlusCircle className="mr-2 h-4 w-4" /> Add Event
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Create New Event</DialogTitle>
                            <DialogDescription>Fill in the details for your new event.</DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                            <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="title" className="text-right">Title</Label>
                                <Input id="title" value={eventTitle} onChange={(e) => setEventTitle(e.target.value)} className="col-span-3" />
                            </div>
                             <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="customer" className="text-right">Customer</Label>
                                 <Popover open={isCustomerPopoverOpen} onOpenChange={setIsCustomerPopoverOpen}>
                                  <PopoverTrigger asChild>
                                    <Button variant="outline" role="combobox" className="col-span-3 justify-between font-normal">
                                      {selectedCustomerId ? customers.find(c => c.id === selectedCustomerId)?.name : "Select customer (optional)..."}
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
                            <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="date" className="text-right">Date</Label>
                                <Popover>
                                    <PopoverTrigger asChild>
                                        <Button
                                            variant={"outline"}
                                            className={cn("w-full justify-start text-left font-normal col-span-3", !eventDate && "text-muted-foreground")}
                                        >
                                            <CalendarIcon className="mr-2 h-4 w-4" />
                                            {eventDate ? format(eventDate, "PPP") : <span>Pick a date</span>}
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-auto p-0">
                                        <Calendar mode="single" selected={eventDate} onSelect={setEventDate} initialFocus />
                                    </PopoverContent>
                                </Popover>
                            </div>
                            <div className="grid grid-cols-4 items-center gap-4">
                                <Label className="text-right">Time</Label>
                                <div className="col-span-3 grid grid-cols-2 gap-2">
                                    <Input type="time" value={eventStartTime} onChange={e => setEventStartTime(e.target.value)} />
                                    <Input type="time" value={eventEndTime} onChange={e => setEventEndTime(e.target.value)} />
                                </div>
                            </div>
                             <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="type" className="text-right">Type</Label>
                                <Select value={eventType} onValueChange={(value: AppEvent['type']) => setEventType(value)}>
                                    <SelectTrigger className="col-span-3"><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="Tasting">Tasting</SelectItem>
                                        <SelectItem value="Promotion">Promotion</SelectItem>
                                        <SelectItem value="Meeting">Meeting</SelectItem>
                                        <SelectItem value="Other">Other</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="description" className="text-right">Description</Label>
                                <Textarea id="description" value={eventDescription} onChange={(e) => setEventDescription(e.target.value)} className="col-span-3" placeholder="(Optional)"/>
                            </div>
                        </div>
                        <DialogFooter>
                            <Button onClick={handleSaveEvent}>Save Event</Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>

            <Card className="h-full flex flex-col">
                <CardContent className="flex-1 flex flex-col md:flex-row gap-6 p-4">
                     <div className="flex-1 md:border-r md:pr-6">
                        <Calendar
                            mode="single"
                            selected={selectedDate}
                            onSelect={setSelectedDate}
                            className="rounded-md"
                             classNames={{
                                day: "h-12 w-12 text-base",
                                head_cell: "w-12",
                            }}
                            components={{
                                DayContent: ({ date }) => {
                                    const dayEvents = events.filter(e => isSameDay(new Date(e.date), date));
                                    return (
                                        <div className="relative h-full w-full flex items-center justify-center">
                                            <span>{format(date, 'd')}</span>
                                            {dayEvents.length > 0 && (
                                                <div className="absolute bottom-1 w-2 h-2 rounded-full bg-primary" />
                                            )}
                                        </div>
                                    );
                                },
                            }}
                        />
                     </div>
                     <div className="md:w-2/3 flex-1 flex flex-col">
                        <h3 className="text-lg font-semibold mb-4">
                            Events for {selectedDate ? format(selectedDate, "MMMM do, yyyy") : 'the selected date'}
                        </h3>
                         <ScrollArea className='flex-1'>
                         <div className="space-y-4 pr-4">
                            {eventsForSelectedDay.length > 0 ? (
                                eventsForSelectedDay.map(event => {
                                    const customer = event.customerId ? customers.find(c => c.id === event.customerId) : null;
                                    return (
                                        <div key={event.id} className={cn('p-4 rounded-lg border-l-4', getEventTypeStyles(event.type))}>
                                            <div className="flex justify-between items-start">
                                                <div>
                                                    <p className="font-bold">{event.title}</p>
                                                    {customer && <p className="text-sm flex items-center gap-1 mt-1 text-muted-foreground"><User className="h-3 w-3" /> {customer.name}</p>}
                                                    <p className="text-sm flex items-center gap-1 mt-1"><Tag className="h-3 w-3" /> {event.type}</p>
                                                    {(event.startTime || event.endTime) && (
                                                        <p className="text-sm flex items-center gap-1 mt-1">
                                                            <Clock className="h-3 w-3" /> 
                                                            {event.startTime}{event.endTime ? ` - ${event.endTime}` : ''}
                                                        </p>
                                                    )}
                                                    {event.description && <p className="text-sm mt-2 flex items-start gap-1"><Info className="h-3 w-3 mt-1 shrink-0" /> {event.description}</p>}
                                                </div>
                                                 <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive/70 hover:text-destructive" onClick={() => deleteEvent(event.id)}>
                                                    <Trash2 className="h-4 w-4" />
                                                 </Button>
                                            </div>
                                        </div>
                                    )
                                })
                            ) : (
                                <p className="text-muted-foreground text-center pt-16">No events planned for this day.</p>
                            )}
                         </div>
                         </ScrollArea>
                     </div>
                </CardContent>
            </Card>
        </div>
    );
}

    