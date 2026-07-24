"use client";

import { useState, useEffect, useRef } from "react";
import { Save, Loader2, Upload, Image as ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { api } from "@/lib/api";
import { getImageUrl } from "@/lib/utils";

export default function SettingsPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [logoType, setLogoType] = useState<"text" | "image">("text");
  const [logoText, setLogoText] = useState("LUXE TRESS");
  const [logoImageUrl, setLogoImageUrl] = useState("");
  const [footerText, setFooterText] = useState("2026 Luxe Tress. All rights reserved.");
  const [announcement, setAnnouncement] = useState("Free shipping on orders over $100 | Use code LUXE20 for 20% off");
  const [footerDescription, setFooterDescription] = useState("Premium quality wigs and hair extensions for the modern woman.");
  const logoInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadSiteSettings();
  }, []);

  const loadSiteSettings = async () => {
    setIsLoading(true);
    try {
      const res = await api.getSiteSettings();
      if (res.success && res.data) {
        const d = res.data as any;
        if (d.logo) {
          if (d.logo.type === "image" && d.logo.url) {
            setLogoType("image");
            setLogoImageUrl(d.logo.url);
          } else if (d.logo.text) {
            setLogoType("text");
            setLogoText(d.logo.text);
          }
        }
        if (d.footerText) {
          setFooterText(d.footerText);
        }
        if (d.announcement) {
          setAnnouncement(d.announcement);
        }
        if (d.footerDescription) {
          setFooterDescription(d.footerDescription);
        }
      }
    } catch (err) {
      console.error("Failed to load settings:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const result = await api.uploadImage(file);
      if (result?.url) {
        setLogoImageUrl(result.url);
        setLogoType("image");
      }
    } catch (err) {
      console.error("Logo upload failed:", err);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const logoData = logoType === "image"
        ? { type: "image", url: logoImageUrl }
        : { type: "text", text: logoText };

      await Promise.all([
        api.updateSiteSetting("site_logo", logoData),
        api.updateSiteSetting("site_footer_text", footerText),
        api.updateSiteSetting("site_announcement", announcement),
        api.updateSiteSetting("site_footer_description", footerDescription),
      ]);
      alert("Settings saved!");
    } catch (err) {
      console.error("Failed to save:", err);
      alert("Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
          <p className="text-muted-foreground">Configure your store settings</p>
        </div>
        <Button onClick={handleSave} disabled={saving}>
          {saving ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Save className="mr-2 h-4 w-4" />
          )}
          Save Changes
        </Button>
      </div>

      <Tabs defaultValue="general" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="branding">Branding</TabsTrigger>
          <TabsTrigger value="seo">SEO</TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Site Content</CardTitle>
              <CardDescription>Manage announcement bar and footer text</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Announcement Bar Text</Label>
                <Input
                  value={announcement}
                  onChange={(e) => setAnnouncement(e.target.value)}
                  placeholder="Free shipping on orders over $100..."
                />
                <p className="text-xs text-muted-foreground">
                  Displayed at the very top of every page
                </p>
              </div>
              <div className="space-y-2">
                <Label>Footer Copyright Text</Label>
                <Input
                  value={footerText}
                  onChange={(e) => setFooterText(e.target.value)}
                  placeholder="2026 Luxe Tress. All rights reserved."
                />
              </div>
              <div className="space-y-2">
                <Label>Footer About Description</Label>
                <Textarea
                  value={footerDescription}
                  onChange={(e) => setFooterDescription(e.target.value)}
                  placeholder="Premium quality wigs and hair extensions..."
                  rows={3}
                />
                <p className="text-xs text-muted-foreground">
                  Shown below the logo in the footer
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="branding" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Logo</CardTitle>
              <CardDescription>Choose between text logo or image logo</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Button
                  variant={logoType === "text" ? "default" : "outline"}
                  onClick={() => setLogoType("text")}
                  type="button"
                >
                  Text Logo
                </Button>
                <Button
                  variant={logoType === "image" ? "default" : "outline"}
                  onClick={() => setLogoType("image")}
                  type="button"
                >
                  Image Logo
                </Button>
              </div>

              {logoType === "text" ? (
                <div className="space-y-2">
                  <Label>Logo Text</Label>
                  <Input
                    value={logoText}
                    onChange={(e) => setLogoText(e.target.value)}
                    placeholder="LUXE TRESS"
                  />
                </div>
              ) : (
                <div className="space-y-2">
                  <Label>Logo Image</Label>
                  <input
                    ref={logoInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleLogoUpload}
                  />
                  {logoImageUrl ? (
                    <div className="relative">
                      <img
                        src={getImageUrl(logoImageUrl)}
                        alt="Logo"
                        className="h-20 rounded border bg-white p-2 object-contain"
                      />
                      <Button
                        variant="ghost"
                        size="sm"
                        className="absolute -top-2 -right-2"
                        onClick={() => { setLogoImageUrl(""); setLogoType("text"); }}
                      >
                        &times;
                      </Button>
                    </div>
                  ) : (
                    <Button
                      variant="outline"
                      onClick={() => logoInputRef.current?.click()}
                    >
                      <Upload className="mr-2 h-4 w-4" />
                      Upload Logo
                    </Button>
                  )}
                </div>
              )}

              <div className="mt-4 rounded-lg border bg-muted/30 p-4">
                <p className="text-xs text-muted-foreground mb-2">Preview:</p>
                <h2 className="font-serif text-2xl font-bold tracking-wider">
                  {logoType === "text" ? (
                    <>
                      <span className="gold-text">{logoText.split(" ")[0] || "LUXE"}</span>{" "}
                      <span>{logoText.split(" ").slice(1).join(" ") || "TRESS"}</span>
                    </>
                  ) : logoImageUrl ? (
                    <img src={getImageUrl(logoImageUrl)} alt="Logo" className="h-10 object-contain" />
                  ) : (
                    <span className="gold-text">LUXE</span>
                  )}
                </h2>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="seo" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>SEO Settings</CardTitle>
              <CardDescription>Search engine optimization settings</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Meta Title</Label>
                <Input defaultValue="Luxe Tress - Premium Hair Extensions" />
              </div>
              <div className="space-y-2">
                <Label>Meta Description</Label>
                <Textarea
                  defaultValue="Shop premium quality hair extensions, frontals, closures, and wigs at Luxe Tress. 100% human hair, tangle-free, shedding-free."
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
