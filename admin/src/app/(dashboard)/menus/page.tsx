"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Save, Loader2 } from "lucide-react";
import { api } from "@/lib/api";
import { HeaderMenuForm } from "./HeaderMenuForm";
import { FooterLinksForm } from "./FooterLinksForm";
import { SocialLinksForm } from "./SocialLinksForm";
import { PaymentMethodsForm } from "./PaymentMethodsForm";
import type { ApiResponse } from "@/types";

interface SettingsGroup {
  key: string;
  value: any;
  group: string;
}

export default function MenusPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [headerItems, setHeaderItems] = useState<any[]>([]);
  const [footerSections, setFooterSections] = useState<any[]>([]);
  const [socialItems, setSocialItems] = useState<any[]>([]);
  const [paymentItems, setPaymentItems] = useState<any[]>([]);

  useEffect(() => {
    fetchMenus();
  }, []);

  const fetchMenus = async () => {
    setLoading(true);
    try {
      const response = await api.getSettings() as ApiResponse<Record<string, any[]>>;
      const data = response.data || {};
      const menuGroup = data.menu || [];

      const findSetting = (key: string) => {
        const setting = menuGroup.find((s: any) => s.key === key);
        return setting?.value || null;
      };

      const headerVal = findSetting("menu_header");
      const footerVal = findSetting("menu_footer_links");
      const socialVal = findSetting("menu_footer_social");
      const paymentVal = findSetting("menu_footer_payments");

      setHeaderItems(Array.isArray(headerVal) ? headerVal.map((item: any) => ({ ...item, children: item.children || [] })) : []);
      setFooterSections(Array.isArray(footerVal) ? footerVal : []);
      setSocialItems(Array.isArray(socialVal) ? socialVal : []);
      setPaymentItems(Array.isArray(paymentVal) ? paymentVal : []);
    } catch (err) {
      console.error("Failed to load menus:", err);
      setError("Failed to load menus");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      await api.updateSettings([
        { key: "menu_header", value: headerItems, group: "menu" },
        { key: "menu_footer_links", value: footerSections, group: "menu" },
        { key: "menu_footer_social", value: socialItems, group: "menu" },
        { key: "menu_footer_payments", value: paymentItems, group: "menu" },
      ]);
      setSuccess("All menus saved successfully!");
      setTimeout(() => setSuccess(""), 3000);
    } catch (err: any) {
      setError(err?.message || "Failed to save menus");
    } finally {
      setSaving(false);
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
          <h1 className="text-2xl font-bold tracking-tight">Navigation Menus</h1>
          <p className="text-muted-foreground">Manage header navigation, footer links, social media, and payment methods</p>
        </div>
        <div className="flex items-center gap-3">
          {error && <p className="text-sm text-destructive">{error}</p>}
          {success && <p className="text-sm text-green-600">{success}</p>}
          <Button onClick={handleSave} disabled={saving}>
            {saving ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" />
                Save All Menus
              </>
            )}
          </Button>
        </div>
      </div>

      <Tabs defaultValue="header" className="space-y-6">
        <TabsList>
          <TabsTrigger value="header">Header</TabsTrigger>
          <TabsTrigger value="footer">Footer Links</TabsTrigger>
          <TabsTrigger value="social">Social Media</TabsTrigger>
          <TabsTrigger value="payments">Payment Methods</TabsTrigger>
        </TabsList>

        <TabsContent value="header">
          <HeaderMenuForm items={headerItems} onChange={setHeaderItems} />
        </TabsContent>

        <TabsContent value="footer">
          <FooterLinksForm items={footerSections} onChange={setFooterSections} />
        </TabsContent>

        <TabsContent value="social">
          <SocialLinksForm items={socialItems} onChange={setSocialItems} />
        </TabsContent>

        <TabsContent value="payments">
          <PaymentMethodsForm items={paymentItems} onChange={setPaymentItems} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
