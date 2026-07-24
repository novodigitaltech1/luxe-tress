"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Plus, Trash2 } from "lucide-react";

interface PaymentItem {
  id: string;
  name: string;
  sortOrder: number;
  isActive: boolean;
}

interface Props {
  items: PaymentItem[];
  onChange: (items: PaymentItem[]) => void;
}

let idCounter = Date.now();
function genId() {
  idCounter++;
  return `pm_${idCounter}`;
}

export function PaymentMethodsForm({ items, onChange }: Props) {
  const addItem = () => {
    onChange([...items, { id: genId(), name: '', sortOrder: items.length + 1, isActive: true }]);
  };

  const updateItem = (index: number, field: keyof PaymentItem, value: any) => {
    onChange(items.map((item, i) => (i === index ? { ...item, [field]: value } : item)));
  };

  const deleteItem = (index: number) => {
    onChange(items.filter((_, i) => i !== index).map((item, i) => ({ ...item, sortOrder: i + 1 })));
  };

  const moveItem = (index: number, direction: 1 | -1) => {
    const newItems = [...items];
    const target = index + direction;
    if (target < 0 || target >= newItems.length) return;
    [newItems[index], newItems[target]] = [newItems[target], newItems[index]];
    onChange(newItems.map((item, i) => ({ ...item, sortOrder: i + 1 })));
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Payment Methods</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {items.length === 0 && (
          <p className="py-8 text-center text-sm text-muted-foreground">No payment methods yet. Add one below.</p>
        )}
        {items.map((item, index) => (
          <div key={item.id} className="flex items-start gap-3 rounded-lg border p-3">
            <div className="flex flex-col gap-1 pt-1">
              <button
                type="button"
                onClick={() => moveItem(index, -1)}
                disabled={index === 0}
                className="rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-30"
              >
                <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" /></svg>
              </button>
              <button
                type="button"
                onClick={() => moveItem(index, 1)}
                disabled={index === items.length - 1}
                className="rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-30"
              >
                <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
              </button>
            </div>
            <div className="flex flex-1 flex-col gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs">Name</Label>
                <Input
                  value={item.name}
                  onChange={(e) => updateItem(index, 'name', e.target.value)}
                  placeholder="e.g. Visa, PayPal"
                  className="h-8 text-sm"
                />
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Switch
                    id={`pm-active-${index}`}
                    checked={item.isActive}
                    onCheckedChange={(v) => updateItem(index, 'isActive', v)}
                  />
                  <Label htmlFor={`pm-active-${index}`} className="text-xs text-muted-foreground">Active</Label>
                </div>
                <Button type="button" variant="ghost" size="icon" onClick={() => deleteItem(index)} className="h-7 w-7 text-destructive hover:bg-destructive/10">
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          </div>
        ))}
        <Button type="button" variant="outline" onClick={addItem} className="w-full">
          <Plus className="mr-2 h-4 w-4" />
          Add Payment Method
        </Button>
      </CardContent>
    </Card>
  );
}
