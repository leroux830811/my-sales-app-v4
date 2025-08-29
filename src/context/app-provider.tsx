
"use client";

import React, { ReactNode } from 'react';
import { ThemeProvider } from '@/context/theme-context';
import { CustomerProvider } from '@/context/customer-context';
import { ProductProvider } from '@/context/product-context';
import { InteractionProvider } from '@/context/interaction-context';
import { OrderProvider } from '@/context/order-context';
import { PhotoProvider } from '@/context/photo-context';
import { ReminderProvider } from '@/context/reminder-context';
import { RouteProvider } from '@/context/route-context';
import { StockReturnProvider } from '@/context/stock-return-context';
import { EventProvider } from './event-context';
import { Toaster } from '@/components/ui/toaster';

export function AppProvider({ children }: { children: ReactNode }) {
    return (
        <ThemeProvider>
            <CustomerProvider>
                <ProductProvider>
                    <InteractionProvider>
                        <OrderProvider>
                            <PhotoProvider>
                                <ReminderProvider>
                                    <RouteProvider>
                                        <StockReturnProvider>
                                            <EventProvider>
                                                {children}
                                                <Toaster />
                                            </EventProvider>
                                        </StockReturnProvider>
                                    </RouteProvider>
                                </ReminderProvider>
                            </PhotoProvider>
                        </OrderProvider>
                    </InteractionProvider>
                </ProductProvider>
            </CustomerProvider>
        </ThemeProvider>
    );
}
