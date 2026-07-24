"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Trash2 } from "lucide-react";

const SOCIAL_PLATFORMS = [
  { value: 'facebook', label: 'Facebook' },
  { value: 'twitter', label: 'Twitter' },
  { value: 'instagram', label: 'Instagram' },
  { value: 'youtube', label: 'YouTube' },
  { value: 'tiktok', label: 'TikTok' },
  { value: 'pinterest', label: 'Pinterest' },
  { value: 'linkedin', label: 'LinkedIn' },
];

interface SocialItem {
  id: string;
  platform: string;
  href: string;
  icon: string;
  label: string;
  sortOrder: number;
  isActive: boolean;
}

interface Props {
  items: SocialItem[];
  onChange: (items: SocialItem[]) => void;
}

let idCounter = Date.now();
function genId() {
  idCounter++;
  return `soc_${idCounter}`;
}

export function SocialLinksForm({ items, onChange }: Props) {
  const activeItems = items.filter((i) => i.isActive !== false);

  const addItem = () => {
    onChange([...items, { id: genId(), platform: 'facebook', href: '', icon: 'facebook', label: 'Facebook', sortOrder: items.length + 1, isActive: true }]);
  };

  const updateItem = (index: number, field: keyof SocialItem, value: any) => {
    onChange(items.map((item, i) => {
      if (i !== index) return item;
      const updated = { ...item, [field]: value };
      if (field === 'platform') {
        updated.icon = value;
        updated.label = SOCIAL_PLATFORMS.find((p) => p.value === value)?.label || value;
      }
      return updated;
    }));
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
        <CardTitle className="text-lg">Social Media Links</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {items.length === 0 && (
          <p className="py-8 text-center text-sm text-muted-foreground">No social links yet. Add one below.</p>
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
              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs">Platform</Label>
                  <Select value={item.platform} onValueChange={(v) => updateItem(index, 'platform', v)}>
                    <SelectTrigger className="h-8 text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {SOCIAL_PLATFORMS.map((p) => (
                        <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">URL</Label>
                  <Input
                    value={item.href}
                    onChange={(e) => updateItem(index, 'href', e.target.value)}
                    placeholder="https://facebook.com/..."
                    className="h-8 text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Label</Label>
                  <Input
                    value={item.label}
                    onChange={(e) => updateItem(index, 'label', e.target.value)}
                    placeholder="Facebook"
                    className="h-8 text-sm"
                  />
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Switch
                    id={`social-active-${index}`}
                    checked={item.isActive}
                    onCheckedChange={(v) => updateItem(index, 'isActive', v)}
                  />
                  <Label htmlFor={`social-active-${index}`} className="text-xs text-muted-foreground">Active</Label>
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
          Add Social Link
        </Button>
      </CardContent>
    </Card>
  );
}
