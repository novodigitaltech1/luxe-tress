"use client";

import { useState, useEffect } from "react";
import { Plus, Loader2, GripVertical, Pencil, Trash2, Eye, EyeOff, ArrowUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { api } from "@/lib/api";
import { getImageUrl } from "@/lib/utils";

interface Slider {
  id: string;
  title: string;
  subtitle?: string;
  description?: string;
  buttonText?: string;
  buttonLink?: string;
  image?: string;
  mobileImage?: string;
  titleColor?: string;
  subtitleColor?: string;
  descriptionColor?: string;
  isActive: boolean;
  sortOrder: number;
}

export default function SlidersPage() {
  const [sliders, setSliders] = useState<Slider[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingSlider, setEditingSlider] = useState<Slider | null>(null);
  const [form, setForm] = useState({
    title: "",
    subtitle: "",
    description: "",
    buttonText: "",
    buttonLink: "/products",
    image: "",
    mobileImage: "",
    titleColor: "#ffffff",
    subtitleColor: "#ffffff",
    descriptionColor: "#ffffff",
    isActive: true,
    sortOrder: 0,
  });

  useEffect(() => {
    fetchSliders();
  }, []);

  const fetchSliders = async () => {
    try {
      const res = await api.getSliders();
      if (res.success && res.data) {
        const data = Array.isArray(res.data) ? res.data : res.data?.value || [];
        setSliders(data);
      }
    } catch (err) {
      console.error("Failed to load sliders:", err);
    } finally {
      setLoading(false);
    }
  };

  const openAdd = () => {
    setEditingSlider(null);
    setForm({
      title: "",
      subtitle: "",
      description: "",
      buttonText: "Shop Now",
      buttonLink: "/products",
      image: "",
      mobileImage: "",
      titleColor: "#ffffff",
      subtitleColor: "#ffffff",
      descriptionColor: "#ffffff",
      isActive: true,
      sortOrder: sliders.length,
    });
    setDialogOpen(true);
  };

  const openEdit = (slider: Slider) => {
    setEditingSlider(slider);
    setForm({
      title: slider.title,
      subtitle: slider.subtitle || "",
      description: slider.description || "",
      buttonText: slider.buttonText || "Shop Now",
      buttonLink: slider.buttonLink || "/products",
      image: slider.image || "",
      mobileImage: slider.mobileImage || "",
      titleColor: slider.titleColor || "#ffffff",
      subtitleColor: slider.subtitleColor || "#ffffff",
      descriptionColor: slider.descriptionColor || "#ffffff",
      isActive: slider.isActive,
      sortOrder: slider.sortOrder,
    });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      let updated: Slider[];
      if (editingSlider) {
        updated = sliders.map((s) =>
          s.id === editingSlider.id ? { ...s, ...form } : s
        );
      } else {
        updated = [
          ...sliders,
          { id: `slide_${Date.now()}`, ...form },
        ];
      }
      await api.updateSliders(updated);
      setSliders(updated);
      setDialogOpen(false);
    } catch (err) {
      console.error("Failed to save slider:", err);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this slide?")) return;
    const updated = sliders.filter((s) => s.id !== id);
    try {
      await api.updateSliders(updated);
      setSliders(updated);
    } catch (err) {
      console.error("Failed to delete slider:", err);
    }
  };

  const handleToggle = async (id: string) => {
    const updated = sliders.map((s) =>
      s.id === id ? { ...s, isActive: !s.isActive } : s
    );
    try {
      await api.updateSliders(updated);
      setSliders(updated);
    } catch (err) {
      console.error("Failed to toggle slider:", err);
    }
  };

  const handleReorder = async (id: string, direction: "up" | "down") => {
    const idx = sliders.findIndex((s) => s.id === id);
    if (idx === -1) return;
    const newIdx = direction === "up" ? idx - 1 : idx + 1;
    if (newIdx < 0 || newIdx >= sliders.length) return;
    const updated = [...sliders];
    [updated[idx], updated[newIdx]] = [updated[newIdx], updated[idx]];
    updated.forEach((s, i) => (s.sortOrder = i));
    try {
      await api.updateSliders(updated);
      setSliders(updated);
    } catch (err) {
      console.error("Failed to reorder:", err);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Home Slider</h1>
          <p className="text-muted-foreground">Manage the hero slider on your home page</p>
        </div>
        <Button onClick={openAdd}>
          <Plus className="mr-2 h-4 w-4" />
          Add Slide
        </Button>
      </div>

      {sliders.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <p className="mb-4 text-muted-foreground">No slides yet</p>
            <Button onClick={openAdd}>
              <Plus className="mr-2 h-4 w-4" />
              Add Your First Slide
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {sliders.map((slider, index) => (
            <Card key={slider.id}>
              <CardContent className="flex items-center gap-4 p-4">
                <div className="flex flex-col gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6"
                    onClick={() => handleReorder(slider.id, "up")}
                    disabled={index === 0}
                  >
                    <ArrowUpDown className="h-3 w-3" />
                  </Button>
                </div>

                {slider.image ? (
                  <img
                    src={getImageUrl(slider.image)}
                    alt={slider.title}
                    className="h-16 w-28 rounded object-cover"
                  />
                ) : (
                  <div className="flex h-16 w-28 items-center justify-center rounded bg-muted text-xs text-muted-foreground">
                    No image
                  </div>
                )}

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold truncate">{slider.title}</h3>
                    <Badge variant={slider.isActive ? "default" : "secondary"}>
                      {slider.isActive ? "Active" : "Inactive"}
                    </Badge>
                    {slider.subtitle && (
                      <span className="text-sm text-muted-foreground truncate">
                        {slider.subtitle}
                      </span>
                    )}
                  </div>
                  {slider.buttonText && (
                    <p className="text-sm text-muted-foreground">
                      Button: &quot;{slider.buttonText}&quot; → {slider.buttonLink}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleToggle(slider.id)}
                  >
                    {slider.isActive ? (
                      <Eye className="h-4 w-4" />
                    ) : (
                      <EyeOff className="h-4 w-4 text-muted-foreground" />
                    )}
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => openEdit(slider)}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(slider.id)}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-[500px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingSlider ? "Edit Slide" : "Add Slide"}</DialogTitle>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Label>Title *</Label>
                <input
                  type="color"
                  value={form.titleColor}
                  onChange={(e) => setForm({ ...form, titleColor: e.target.value })}
                  className="h-5 w-5 cursor-pointer rounded border border-input"
                />
                <span className="text-xs text-muted-foreground">{form.titleColor}</span>
              </div>
              <Input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Elevate Your Style"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Label>Subtitle</Label>
                <input
                  type="color"
                  value={form.subtitleColor}
                  onChange={(e) => setForm({ ...form, subtitleColor: e.target.value })}
                  className="h-5 w-5 cursor-pointer rounded border border-input"
                />
                <span className="text-xs text-muted-foreground">{form.subtitleColor}</span>
              </div>
              <Input
                value={form.subtitle}
                onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                placeholder="e.g. Premium Collection 2024"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Label>Description</Label>
                <input
                  type="color"
                  value={form.descriptionColor}
                  onChange={(e) => setForm({ ...form, descriptionColor: e.target.value })}
                  className="h-5 w-5 cursor-pointer rounded border border-input"
                />
                <span className="text-xs text-muted-foreground">{form.descriptionColor}</span>
              </div>
              <Textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Brief description for the slide"
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Button Text</Label>
                <Input
                  value={form.buttonText}
                  onChange={(e) => setForm({ ...form, buttonText: e.target.value })}
                  placeholder="Shop Now"
                />
              </div>
              <div className="space-y-2">
                <Label>Button Link</Label>
                <Input
                  value={form.buttonLink}
                  onChange={(e) => setForm({ ...form, buttonLink: e.target.value })}
                  placeholder="/products"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Background Image URL</Label>
              <Input
                value={form.image}
                onChange={(e) => setForm({ ...form, image: e.target.value })}
                placeholder="https://... or /uploads/..."
              />
              {form.image && (
                <img
                  src={getImageUrl(form.image)}
                  alt="Preview"
                  className="mt-2 h-32 w-full rounded object-cover"
                />
              )}
            </div>

            <div className="space-y-2">
              <Label>Mobile Image URL (optional)</Label>
              <Input
                value={form.mobileImage}
                onChange={(e) => setForm({ ...form, mobileImage: e.target.value })}
                placeholder="Separate image for mobile view"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center justify-between">
                <Label>Active</Label>
                <Switch
                  checked={form.isActive}
                  onCheckedChange={(v) => setForm({ ...form, isActive: v })}
                />
              </div>
              <div className="space-y-2">
                <Label>Sort Order</Label>
                <Input
                  type="number"
                  value={form.sortOrder}
                  onChange={(e) => setForm({ ...form, sortOrder: parseInt(e.target.value) || 0 })}
                />
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={saving || !form.title}>
              {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              {editingSlider ? "Update" : "Add"} Slide
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
