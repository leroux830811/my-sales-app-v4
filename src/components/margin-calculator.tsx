
"use client";

import { useState, useEffect } from "react";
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

interface MarginCalculatorProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function MarginCalculator({ open, onOpenChange }: MarginCalculatorProps) {
  const [costPrice, setCostPrice] = useState("");
  const [sellingPrice, setSellingPrice] = useState("");
  const [dealPercentage, setDealPercentage] = useState("");
  const [margin, setMargin] = useState(0);
  const [marginPercentage, setMarginPercentage] = useState(0);
  const [markupPercentage, setMarkupPercentage] = useState(0);
  const [dealPrice, setDealPrice] = useState(0);

  useEffect(() => {
    const cost = parseFloat(costPrice);
    const selling = parseFloat(sellingPrice);
    const deal = parseFloat(dealPercentage);

    if (!isNaN(cost) && !isNaN(selling)) {
      let currentSelling = selling;
      if (!isNaN(deal) && deal > 0) {
        const dealPriceValue = selling * (1 - deal / 100);
        setDealPrice(dealPriceValue);
        currentSelling = dealPriceValue;
      } else {
        setDealPrice(0);
      }
      
      const marginValue = currentSelling - cost;
      setMargin(marginValue);

      if (currentSelling > 0) {
        setMarginPercentage((marginValue / currentSelling) * 100);
      } else {
        setMarginPercentage(0);
      }

      if (cost > 0) {
        setMarkupPercentage((marginValue / cost) * 100);
      } else {
        setMarkupPercentage(0);
      }
    } else {
      setMargin(0);
      setMarginPercentage(0);
      setMarkupPercentage(0);
      setDealPrice(0);
    }
  }, [costPrice, sellingPrice, dealPercentage]);
  
  useEffect(() => {
    // Reset fields when dialog is closed
    if (!open) {
        setCostPrice("");
        setSellingPrice("");
        setDealPercentage("");
    }
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Margin Calculator</DialogTitle>
          <DialogDescription>
            Quickly calculate your margin and markup for a product.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="cost-price" className="text-right">
              Cost Price
            </Label>
            <Input
              id="cost-price"
              type="number"
              value={costPrice}
              onChange={(e) => setCostPrice(e.target.value)}
              className="col-span-3"
              placeholder="e.g., 100.00"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="selling-price" className="text-right">
              Selling Price
            </Label>
            <Input
              id="selling-price"
              type="number"
              value={sellingPrice}
              onChange={(e) => setSellingPrice(e.target.value)}
              className="col-span-3"
              placeholder="e.g., 150.00"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="deal-percentage" className="text-right">
              Deal %
            </Label>
            <Input
              id="deal-percentage"
              type="number"
              value={dealPercentage}
              onChange={(e) => setDealPercentage(e.target.value)}
              className="col-span-3"
              placeholder="e.g., 5"
            />
          </div>
          <Separator />
          {dealPrice > 0 && (
            <>
              <div className="flex justify-between items-center text-base">
                <span className="text-muted-foreground">New Deal Price:</span>
                <span className="font-bold text-primary">R{dealPrice.toFixed(2)}</span>
              </div>
              <Separator />
            </>
          )}
          <div className="mt-4 space-y-4 text-sm">
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Margin Amount:</span>
              <span className="font-bold">R{margin.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Margin %:</span>
              <span className="font-bold">{marginPercentage.toFixed(2)}%</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Markup %:</span>
              <span className="font-bold">{markupPercentage.toFixed(2)}%</span>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
