"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Trash2, ChevronUp, ChevronDown } from "lucide-react";

interface MenuItemEditorProps {
  label: string;
  href: string;
  isExternal: boolean;
  onLabelChange: (value: string) => void;
  onHrefChange: (value: string) => void;
  onExternalChange: (value: boolean) => void;
  onDelete: () => void;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  isFirst?: boolean;
  isLast?: boolean;
  showOrder?: boolean;
}

export function MenuItemEditor({
  label,
  href,
  isExternal,
  onLabelChange,
  onHrefChange,
  onExternalChange,
  onDelete,
  onMoveUp,
  onMoveDown,
  isFirst,
  isLast,
  showOrder = true,
}: MenuItemEditorProps) {
  return (
    <div className="flex items-start gap-3 rounded-lg border p-3">
      {showOrder && (
        <div className="flex flex-col gap-1 pt-1">
          <button
            type="button"
            onClick={onMoveUp}
            disabled={isFirst}
            className="rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-30"
          >
            <ChevronUp className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onMoveDown}
            disabled={isLast}
            className="rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-30"
          >
            <ChevronDown className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
      <div className="flex flex-1 flex-col gap-3">
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label className="text-xs">Label</Label>
            <Input
              value={label}
              onChange={(e) => onLabelChange(e.target.value)}
              placeholder="Menu label"
              className="h-8 text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">URL</Label>
            <Input
              value={href}
              onChange={(e) => onHrefChange(e.target.value)}
              placeholder="/path or https://"
              className="h-8 text-sm"
            />
          </div>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Switch
              id={`external-${label}`}
              checked={isExternal}
              onCheckedChange={onExternalChange}
            />
            <Label htmlFor={`external-${label}`} className="text-xs text-muted-foreground">
              Open in new tab
            </Label>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onDelete}
            className="h-7 w-7 text-destructive hover:bg-destructive/10"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
