"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus } from "lucide-react";
import { MenuItemEditor } from "./MenuItemEditor";

interface NavChild {
  id: string;
  label: string;
  href: string;
  isExternal: boolean;
  sortOrder: number;
}

interface NavItem {
  id: string;
  label: string;
  href: string;
  isExternal: boolean;
  sortOrder: number;
  children: NavChild[];
}

interface Props {
  items: NavItem[];
  onChange: (items: NavItem[]) => void;
}

let idCounter = Date.now();
function genId(prefix: string) {
  idCounter++;
  return `${prefix}_${idCounter}`;
}

export function HeaderMenuForm({ items, onChange }: Props) {
  const moveItem = (index: number, direction: 1 | -1) => {
    const newItems = [...items];
    const target = index + direction;
    if (target < 0 || target >= newItems.length) return;
    [newItems[index], newItems[target]] = [newItems[target], newItems[index]];
    onChange(newItems.map((item, i) => ({ ...item, sortOrder: i + 1 })));
  };

  const updateItem = (index: number, field: keyof NavItem, value: any) => {
    const newItems = items.map((item, i) =>
      i === index ? { ...item, [field]: value } : item
    );
    onChange(newItems);
  };

  const updateChild = (parentIndex: number, childIndex: number, field: keyof NavChild, value: any) => {
    const newItems = items.map((item, i) => {
      if (i !== parentIndex) return item;
      const newChildren = item.children.map((child, ci) =>
        ci === childIndex ? { ...child, [field]: value } : child
      );
      return { ...item, children: newChildren };
    });
    onChange(newItems);
  };

  const moveChild = (parentIndex: number, childIndex: number, direction: 1 | -1) => {
    const item = items[parentIndex];
    const newChildren = [...item.children];
    const target = childIndex + direction;
    if (target < 0 || target >= newChildren.length) return;
    [newChildren[childIndex], newChildren[target]] = [newChildren[target], newChildren[childIndex]];
    updateItem(parentIndex, 'children', newChildren.map((c, i) => ({ ...c, sortOrder: i + 1 })));
  };

  const addItem = () => {
    const newItem: NavItem = {
      id: genId('nav'),
      label: '',
      href: '/',
      isExternal: false,
      sortOrder: items.length + 1,
      children: [],
    };
    onChange([...items, newItem]);
  };

  const addChild = (parentIndex: number) => {
    const item = items[parentIndex];
    const newChild: NavChild = {
      id: genId('nav_child'),
      label: '',
      href: '/',
      isExternal: false,
      sortOrder: item.children.length + 1,
    };
    updateItem(parentIndex, 'children', [...item.children, newChild]);
  };

  const deleteItem = (index: number) => {
    onChange(items.filter((_, i) => i !== index).map((item, i) => ({ ...item, sortOrder: i + 1 })));
  };

  const deleteChild = (parentIndex: number, childIndex: number) => {
    const item = items[parentIndex];
    updateItem(parentIndex, 'children', item.children.filter((_, ci) => ci !== childIndex).map((c, i) => ({ ...c, sortOrder: i + 1 })));
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Header Navigation Items</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {items.length === 0 && (
          <p className="py-8 text-center text-sm text-muted-foreground">No navigation items yet. Add one below.</p>
        )}
        {items.map((item, index) => (
          <div key={item.id} className="space-y-3 rounded-lg border border-border/50 p-4">
            <div className="flex items-center gap-2">
              <span className="rounded bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                #{item.sortOrder}
              </span>
              <span className="text-xs font-medium">Top-level item</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs">Label</Label>
                <Input
                  value={item.label}
                  onChange={(e) => updateItem(index, 'label', e.target.value)}
                  placeholder="e.g. Shop"
                  className="h-8 text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">URL</Label>
                <Input
                  value={item.href}
                  onChange={(e) => updateItem(index, 'href', e.target.value)}
                  placeholder="/products"
                  className="h-8 text-sm"
                />
              </div>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => moveItem(index, -1)}
                    disabled={index === 0}
                    className="h-7 px-2 text-xs"
                  >
                    Up
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => moveItem(index, 1)}
                    disabled={index === items.length - 1}
                    className="h-7 px-2 text-xs"
                  >
                    Down
                  </Button>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => addChild(index)}
                  className="h-7 text-xs"
                >
                  <Plus className="mr-1 h-3 w-3" />
                  Add child
                </Button>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => deleteItem(index)}
                className="h-7 w-7 text-destructive hover:bg-destructive/10"
              >
                <span className="text-xs">✕</span>
              </Button>
            </div>

            {(item.children?.length ?? 0) > 0 && (
              <div className="ml-4 space-y-2 border-l-2 border-muted pl-3">
                <p className="text-xs font-medium text-muted-foreground">Children</p>
                {item.children.map((child, ci) => (
                  <MenuItemEditor
                    key={child.id}
                    label={child.label}
                    href={child.href}
                    isExternal={child.isExternal}
                    onLabelChange={(v) => updateChild(index, ci, 'label', v)}
                    onHrefChange={(v) => updateChild(index, ci, 'href', v)}
                    onExternalChange={(v) => updateChild(index, ci, 'isExternal', v)}
                    onDelete={() => deleteChild(index, ci)}
                    onMoveUp={() => moveChild(index, ci, -1)}
                    onMoveDown={() => moveChild(index, ci, 1)}
                    isFirst={ci === 0}
                    isLast={ci === item.children.length - 1}
                  />
                ))}
              </div>
            )}
          </div>
        ))}

        <Button type="button" variant="outline" onClick={addItem} className="w-full">
          <Plus className="mr-2 h-4 w-4" />
          Add Navigation Item
        </Button>
      </CardContent>
    </Card>
  );
}
