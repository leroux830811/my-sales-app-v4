
"use client";

import { useState, useEffect, useReducer } from "react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Separator } from "./ui/separator";
import { Checkbox } from "./ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Button } from "./ui/button";
import { cn } from "@/lib/utils";

interface MarginCalculatorProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

type DealType = "percentage" | "fixed" | "bogo";

interface State {
    cost: string;
    selling: string;
    margin: string;
    markup: string;
    vatRate: string;
    lastChanged: 'cost' | 'selling' | 'margin' | 'markup' | null;
    
    applyPromotion: boolean;
    dealType: DealType;
    dealValue: string;
    buyX: string;
    getY: string;
}

type Action = 
    | { type: 'SET_FIELD'; field: keyof Omit<State, 'lastChanged'>; value: any }
    | { type: 'RESET' }


const initialState: State = {
    cost: "",
    selling: "",
    margin: "",
    markup: "",
    vatRate: "15",
    lastChanged: null,
    applyPromotion: false,
    dealType: 'percentage',
    dealValue: "",
    buyX: "",
    getY: "",
};

function calculatorReducer(state: State, action: Action): State {
    switch(action.type) {
        case 'SET_FIELD': {
            const newState = { ...state, [action.field]: action.value };
            if (['cost', 'selling', 'margin', 'markup'].includes(action.field)) {
                newState.lastChanged = action.field as 'cost' | 'selling' | 'margin' | 'markup';
            }
            return calculate(newState);
        }
        case 'RESET':
            return initialState;
        default:
            return state;
    }
}

function calculate(state: State): State {
    let { cost, selling, margin, markup, lastChanged } = state;
    let numCost = parseFloat(cost);
    let numSelling = parseFloat(selling);
    let numMargin = parseFloat(margin);
    let numMarkup = parseFloat(markup);
    
    // Clear other fields if cost or selling is cleared
    if(lastChanged === 'cost' && cost === "") return {...state, selling: "", margin: "", markup: "" };
    if(lastChanged === 'selling' && selling === "") return {...state, cost: "", margin: "", markup: "" };

    // Bidirectional calculations
    if (!isNaN(numCost) && lastChanged !== 'selling') {
        if (lastChanged === 'markup' && !isNaN(numMarkup)) {
            numSelling = numCost * (1 + numMarkup / 100);
            state.selling = numSelling.toFixed(2);
        } else if (lastChanged === 'margin' && !isNaN(numMargin)) {
            if (numMargin < 100) {
                 numSelling = numCost / (1 - numMargin / 100);
                 state.selling = numSelling.toFixed(2);
            }
        }
    } else if (!isNaN(numSelling) && lastChanged !== 'cost') {
        if (lastChanged === 'markup' && !isNaN(numMarkup)) {
            numCost = numSelling / (1 + numMarkup / 100);
            state.cost = numCost.toFixed(2);
        } else if (lastChanged === 'margin' && !isNaN(numMargin)) {
             if (numMargin < 100) {
                numCost = numSelling * (1 - numMargin / 100);
                state.cost = numCost.toFixed(2);
             }
        }
    }

    numCost = parseFloat(state.cost);
    numSelling = parseFloat(state.selling);
    
    // Final margin/markup calculation
    if (!isNaN(numCost) && !isNaN(numSelling)) {
        if (numSelling > 0) {
            state.margin = (((numSelling - numCost) / numSelling) * 100).toFixed(2);
        } else {
            state.margin = "";
        }
        if (numCost > 0) {
            state.markup = (((numSelling - numCost) / numCost) * 100).toFixed(2);
        } else {
            state.markup = "";
        }
    }

    return state;
}


export function MarginCalculator({ open, onOpenChange }: MarginCalculatorProps) {
    const [state, dispatch] = useReducer(calculatorReducer, initialState);

    const handleFieldChange = (field: keyof State, value: any) => {
        dispatch({ type: 'SET_FIELD', field, value });
    }

    const handleReset = () => {
        dispatch({ type: 'RESET' });
    }
    
    useEffect(() => {
        if (!open) {
            handleReset();
        }
    }, [open]);

    // DERIVED VALUES FOR DISPLAY
    const numCost = parseFloat(state.cost) || 0;
    const numSelling = parseFloat(state.selling) || 0;
    const numVatRate = parseFloat(state.vatRate) || 0;

    const sellingInclVat = numSelling * (1 + numVatRate / 100);
    const absoluteProfit = numSelling - numCost;

    // Deal calculations
    let effectiveCost = numCost;
    let hasDeal = state.applyPromotion && numCost > 0;
    
    if (hasDeal) {
        if (state.dealType === 'percentage' && parseFloat(state.dealValue) > 0) {
            effectiveCost = numSelling * (1 - (parseFloat(state.dealValue) / 100));
        } else if (state.dealType === 'fixed' && parseFloat(state.dealValue) > 0) {
             effectiveCost = numSelling - parseFloat(state.dealValue);
        } else if (state.dealType === 'bogo' && parseFloat(state.buyX) > 0 && parseFloat(state.getY) > 0) {
            const buyX = parseFloat(state.buyX);
            const getY = parseFloat(state.getY);
            effectiveCost = (numCost * buyX) / (buyX + getY);
        }
    }

    // Use original selling price for deal calculations, not a new cost
    const newAbsoluteProfit = numSelling - effectiveCost;
    const newMargin = numSelling > 0 ? (newAbsoluteProfit / numSelling) * 100 : 0;
    const newMarkup = effectiveCost > 0 ? (newAbsoluteProfit / effectiveCost) * 100 : 0;
    
    const profitDiff = newAbsoluteProfit - absoluteProfit;
    const marginDiff = newMargin - (parseFloat(state.margin) || 0);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl">
        <DialogHeader>
          <DialogTitle>Pricing & Profitability Calculator</DialogTitle>
          <DialogDescription>
            Calculate cost, selling price, margin, and markup. Model promotional deals to see their impact on profit.
          </DialogDescription>
        </DialogHeader>
        <div className="grid md:grid-cols-2 gap-8 py-4">
            {/* Left Side: Inputs */}
            <div className="space-y-6">
                <div>
                    <h3 className="font-semibold text-lg mb-4">Primary Inputs</h3>
                    <div className="space-y-4">
                         <div className="grid grid-cols-3 items-center gap-4">
                            <Label htmlFor="cost-price">Cost Price (Excl. VAT)</Label>
                            <Input id="cost-price" type="number" value={state.cost} onChange={(e) => handleFieldChange('cost', e.target.value)} className="col-span-2" placeholder="0.00" />
                        </div>
                        <div className="grid grid-cols-3 items-center gap-4">
                            <Label htmlFor="selling-price">Selling Price (Excl. VAT)</Label>
                            <Input id="selling-price" type="number" value={state.selling} onChange={(e) => handleFieldChange('selling', e.target.value)} className="col-span-2" placeholder="0.00" />
                        </div>
                         <div className="grid grid-cols-3 items-center gap-4">
                            <Label htmlFor="margin">Margin %</Label>
                            <Input id="margin" type="number" value={state.margin} onChange={(e) => handleFieldChange('margin', e.target.value)} className="col-span-2" placeholder="0.00"/>
                        </div>
                        <div className="grid grid-cols-3 items-center gap-4">
                            <Label htmlFor="markup">Markup %</Label>
                            <Input id="markup" type="number" value={state.markup} onChange={(e) => handleFieldChange('markup', e.target.value)} className="col-span-2" placeholder="0.00"/>
                        </div>
                    </div>
                </div>
                <Separator />
                 <div>
                    <h3 className="font-semibold text-lg mb-4">VAT</h3>
                    <div className="grid grid-cols-3 items-center gap-4">
                        <Label htmlFor="vat-rate">VAT Rate %</Label>
                        <Input id="vat-rate" type="number" value={state.vatRate} onChange={(e) => handleFieldChange('vatRate', e.target.value)} className="col-span-2" />
                    </div>
                </div>
                <Separator />
                <div>
                     <h3 className="font-semibold text-lg mb-4">Promotion</h3>
                     <div className="flex items-center space-x-2 mb-4">
                        <Checkbox id="apply-promotion" checked={state.applyPromotion} onCheckedChange={(checked) => handleFieldChange('applyPromotion', checked)} />
                        <Label htmlFor="apply-promotion">Apply Promotion</Label>
                    </div>
                    {state.applyPromotion && (
                        <div className="space-y-4">
                            <div className="grid grid-cols-3 items-center gap-4">
                                <Label htmlFor="deal-type">Deal Type</Label>
                                <Select value={state.dealType} onValueChange={(value) => handleFieldChange('dealType', value)}>
                                    <SelectTrigger className="col-span-2">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="percentage">Percentage Discount</SelectItem>
                                        <SelectItem value="fixed">Fixed Amount Off</SelectItem>
                                        <SelectItem value="bogo">Buy X Get Y Free</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            {state.dealType !== 'bogo' && (
                                <div className="grid grid-cols-3 items-center gap-4">
                                    <Label htmlFor="deal-value">Deal Value</Label>
                                    <Input id="deal-value" type="number" value={state.dealValue} onChange={(e) => handleFieldChange('dealValue', e.target.value)} className="col-span-2" placeholder="e.g., 10 or 10.00"/>
                                </div>
                            )}
                            {state.dealType === 'bogo' && (
                                <div className="grid grid-cols-3 items-center gap-4">
                                    <Label>Buy/Get</Label>
                                    <div className="col-span-2 flex items-center gap-2">
                                        <Input type="number" value={state.buyX} onChange={(e) => handleFieldChange('buyX', e.target.value)} placeholder="Buy X" aria-label="Buy X"/>
                                        <span className="text-muted-foreground">get</span>
                                        <Input type="number" value={state.getY} onChange={(e) => handleFieldChange('getY', e.target.value)} placeholder="Get Y" aria-label="Get Y"/>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>
                 <Button variant="outline" onClick={handleReset} className="w-full mt-4">Reset</Button>
            </div>
            {/* Right Side: Results */}
            <div className="space-y-6">
                <div className="bg-muted/50 p-6 rounded-lg">
                    <h3 className="font-semibold text-lg mb-4">Standard Pricing</h3>
                    <div className="space-y-3 text-sm">
                        <div className="flex justify-between items-center"><span className="text-muted-foreground">Cost Price (Excl. VAT)</span> <span className="font-bold">R{numCost.toFixed(2)}</span></div>
                        <div className="flex justify-between items-center"><span className="text-muted-foreground">Selling Price (Excl. VAT)</span> <span className="font-bold">R{numSelling.toFixed(2)}</span></div>
                        <Separator />
                        <div className="flex justify-between items-center text-xl"><span className="text-muted-foreground">Selling Price (Incl. VAT)</span> <span className="font-bold text-primary">R{sellingInclVat.toFixed(2)}</span></div>
                         <Separator />
                        <div className="flex justify-between items-center"><span className="text-muted-foreground">Gross Margin</span> <span className="font-bold">{parseFloat(state.margin) || 0.00}%</span></div>
                        <div className="flex justify-between items-center"><span className="text-muted-foreground">Markup</span> <span className="font-bold">{parseFloat(state.markup) || 0.00}%</span></div>
                        <div className="flex justify-between items-center"><span className="text-muted-foreground">Absolute Profit</span> <span className="font-bold">R{absoluteProfit.toFixed(2)}</span></div>
                    </div>
                </div>
                 {state.applyPromotion && (
                    <div className="bg-muted/50 p-6 rounded-lg">
                        <h3 className="font-semibold text-lg mb-4">With Deal Applied</h3>
                        <div className="space-y-3 text-sm">
                           <div className="flex justify-between items-center"><span className="text-muted-foreground">Effective Selling Price</span> <span className="font-bold">R{effectiveCost.toFixed(2)}</span></div>
                           <Separator />
                            <div className="flex justify-between items-center">
                               <span className="text-muted-foreground">New Gross Margin</span>
                               <div className="font-bold text-right">
                                   {newMargin.toFixed(2)}%
                                   <span className={cn("ml-2 text-xs", marginDiff >= 0 ? "text-green-600" : "text-red-600")}>
                                     ({marginDiff.toFixed(1)}%)
                                   </span>
                                </div>
                           </div>
                           <div className="flex justify-between items-center"><span className="text-muted-foreground">New Markup</span> <span className="font-bold">{newMarkup.toFixed(2)}%</span></div>
                           <div className="flex justify-between items-center">
                               <span className="text-muted-foreground">New Absolute Profit</span>
                                <div className="font-bold text-right">
                                   R{newAbsoluteProfit.toFixed(2)}
                                   <span className={cn("ml-2 text-xs", profitDiff >= 0 ? "text-green-600" : "text-red-600")}>
                                     (R{profitDiff.toFixed(2)})
                                   </span>
                                </div>
                           </div>
                        </div>
                    </div>
                 )}
            </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

    