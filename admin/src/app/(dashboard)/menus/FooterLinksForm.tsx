"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, Trash2 } from "lucide-react";
import { MenuItemEditor } from "./MenuItemEditor";

interface FooterLink {
  id: string;
  label: string;
  href: string;
  isExternal: boolean;
  sortOrder: number;
}

interface FooterSection {
  id: string;
  sectionTitle: string;
  sortOrder: number;
  links: FooterLink[];
}

interface Props {
  items: FooterSection[];
  onChange: (items: FooterSection[]) => void;
}

let idCounter = Date.now();
function genId(prefix: string) {
  idCounter++;
  return `${prefix}_${idCounter}`;
}

export function FooterLinksForm({ items, onChange }: Props) {
  const addSection = () => {
    onChange([...items, { id: genId('sec'), sectionTitle: '', sortOrder: items.length + 1, links: [] }]);
  };

  const updateSection = (index: number, field: keyof FooterSection, value: any) => {
    onChange(items.map((s, i) => (i === index ? { ...s, [field]: value } : s)));
  };

  const deleteSection = (index: number) => {
    onChange(items.filter((_, i) => i !== index).map((s, i) => ({ ...s, sortOrder: i + 1 })));
  };

  const addLink = (sectionIndex: number) => {
    const section = items[sectionIndex];
    const newLink: FooterLink = {
      id: genId('link'),
      label: '',
      href: '/',
      isExternal: false,
      sortOrder: section.links.length + 1,
    };
    updateSection(sectionIndex, 'links', [...section.links, newLink]);
  };

  const updateLink = (sectionIndex: number, linkIndex: number, field: keyof FooterLink, value: any) => {
    const section = items[sectionIndex];
    updateSection(sectionIndex, 'links',
      section.links.map((l, i) => (i === linkIndex ? { ...l, [field]: value } : l))
    );
  };

  const deleteLink = (sectionIndex: number, linkIndex: number) => {
    const section = items[sectionIndex];
    updateSection(sectionIndex, 'links',
      section.links.filter((_, i) => i !== linkIndex).map((l, i) => ({ ...l, sortOrder: i + 1 }))
    );
  };

  const moveLink = (sectionIndex: number, linkIndex: number, direction: 1 | -1) => {
    const section = items[sectionIndex];
    const newLinks = [...section.links];
    const target = linkIndex + direction;
    if (target < 0 || target >= newLinks.length) return;
    [newLinks[linkIndex], newLinks[target]] = [newLinks[target], newLinks[linkIndex]];
    updateSection(sectionIndex, 'links', newLinks.map((l, i) => ({ ...l, sortOrder: i + 1 })));
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Footer Link Sections</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {items.length === 0 && (
          <p className="py-8 text-center text-sm text-muted-foreground">No footer sections yet. Add one below.</p>
        )}
        {items.map((section, si) => (
          <div key={section.id} className="space-y-3 rounded-lg border p-4">
            <div className="flex items-center justify-between">
              <div className="flex-1 space-y-1.5">
                <Label className="text-xs">Section Title</Label>
                <Input
                  value={section.sectionTitle}
                  onChange={(e) => updateSection(si, 'sectionTitle', e.target.value)}
                  placeholder="e.g. Quick Links"
                  className="h-8 text-sm"
                />
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => deleteSection(si)}
                className="ml-3 h-7 w-7 text-destructive hover:bg-destructive/10"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>

            {section.links.map((link, li) => (
              <MenuItemEditor
                key={link.id}
                label={link.label}
                href={link.href}
                isExternal={link.isExternal}
                onLabelChange={(v) => updateLink(si, li, 'label', v)}
                onHrefChange={(v) => updateLink(si, li, 'href', v)}
                onExternalChange={(v) => updateLink(si, li, 'isExternal', v)}
                onDelete={() => deleteLink(si, li)}
                onMoveUp={() => moveLink(si, li, -1)}
                onMoveDown={() => moveLink(si, li, 1)}
                isFirst={li === 0}
                isLast={li === section.links.length - 1}
              />
            ))}

            <Button type="button" variant="outline" size="sm" onClick={() => addLink(si)} className="w-full text-xs">
              <Plus className="mr-1 h-3 w-3" />
              Add Link
            </Button>
          </div>
        ))}

        <Button type="button" variant="outline" onClick={addSection} className="w-full">
          <Plus className="mr-2 h-4 w-4" />
          Add Section
        </Button>
      </CardContent>
    </Card>
  );
}
