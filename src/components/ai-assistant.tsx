
"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "./ui/card";
import { Button } from "./ui/button";
import { Sparkles, Bot, Loader2, RefreshCw } from "lucide-react";
import { generateSummary } from "@/ai/flows/summary-flow";
import { ScrollArea } from "./ui/scroll-area";
import type { Customer, Order, Interaction, Product } from "@/lib/data";
import { Avatar, AvatarFallback } from "./ui/avatar";

interface AIAssistantProps {
    customers: Customer[];
    orders: Order[];
    interactions: Interaction[];
    products: Product[];
}

export function AIAssistant({ customers, orders, interactions, products }: AIAssistantProps) {
    const [summary, setSummary] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const handleGenerateSummary = async () => {
        setIsLoading(true);
        setSummary(null);

        try {
            // Convert maps to arrays of entries for serialization
            const serializableOrders = orders.map(o => ({ ...o, items: Array.from(o.items.entries()) as [string, number][] }));
            
            const response = await generateSummary({
                customers,
                orders: serializableOrders,
                interactions,
                products,
            });
            setSummary(response);
        } catch (error) {
            console.error("AI Summary Error:", error);
            setSummary("Sorry, I encountered an error while generating the summary. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Card className="h-full flex flex-col">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-primary" />
                    AI Sales Summary
                </CardTitle>
                <CardDescription>Get an AI-powered summary of your sales, customers, and recent activity.</CardDescription>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col gap-4 min-h-0">
                 <ScrollArea className="flex-1 pr-4 -mr-4">
                    <div className="space-y-4">
                        {summary ? (
                             <div className="flex items-start gap-3">
                                 <Avatar className="h-8 w-8">
                                    <AvatarFallback><Bot className="h-5 w-5"/></AvatarFallback>
                                 </Avatar>
                                 <div className="p-3 rounded-lg bg-muted max-w-full">
                                     <p className="text-sm whitespace-pre-wrap">{summary}</p>
                                 </div>
                             </div>
                        ) : (
                            !isLoading && (
                                <div className="text-center text-muted-foreground pt-10">
                                    <p>Click the button to generate your sales summary.</p>
                                </div>
                            )
                        )}
                        
                         {isLoading && (
                             <div className="flex items-start gap-3">
                                 <Avatar className="h-8 w-8">
                                    <AvatarFallback><Bot className="h-5 w-5"/></AvatarFallback>
                                 </Avatar>
                                 <div className="p-3 rounded-lg bg-muted flex items-center gap-2">
                                     <Loader2 className="h-4 w-4 animate-spin" />
                                     <p className="text-sm">Analyzing your data...</p>
                                 </div>
                             </div>
                         )}
                    </div>
                </ScrollArea>
                <div className="flex gap-2 items-center mt-auto pt-4">
                    <Button onClick={handleGenerateSummary} disabled={isLoading} className="w-full">
                         {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                        Generate Summary
                    </Button>
                    {summary && (
                         <Button onClick={handleGenerateSummary} disabled={isLoading} variant="outline" size="icon">
                            <RefreshCw className="h-4 w-4" />
                        </Button>
                    )}
                </div>
            </CardContent>
        </Card>
    )
}
