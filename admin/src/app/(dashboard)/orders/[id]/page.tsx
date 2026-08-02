"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter, useParams } from "next/navigation";
import { ArrowLeft, Package, Truck, CreditCard, MapPin, Clock, Loader2, CheckCircle, XCircle, Printer, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/api";
import { formatCurrency, formatDate, getStatusColor } from "@/lib/utils";

export default function OrderDetailPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [notes, setNotes] = useState("");
  const [savingNotes, setSavingNotes] = useState(false);

  const fetchOrder = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.getOrder(id);
      const o = (res as any).data || res;
      setOrder(o);
      setNotes(o.notes || "");
    } catch {
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (id) fetchOrder();
  }, [id, fetchOrder]);

  const updateStatus = async (newStatus: string) => {
    try {
      setUpdating(true);
      await api.updateOrderStatus(id, newStatus);
      await fetchOrder();
    } catch {
    } finally {
      setUpdating(false);
    }
  };

  const updatePaymentStatus = async (newPaymentStatus: string) => {
    try {
      setUpdating(true);
      await api.updatePaymentStatus(id, newPaymentStatus);
      await fetchOrder();
    } catch {
    } finally {
      setUpdating(false);
    }
  };

  const saveNotes = async () => {
    try {
      setSavingNotes(true);
      await api.updateOrderNotes(id, notes);
    } catch {
    } finally {
      setSavingNotes(false);
    }
  };

  const printInvoice = () => {
    const w = window.open("", "_blank");
    if (!w || !order) return;
    const itemsHtml = (order.items || []).map((item: any) => {
      const img = item.product?.images?.[0]?.url || "";
      return `<tr>
        <td style="padding:10px;border-bottom:1px solid #eee">
          <div style="display:flex;align-items:center;gap:10px">
            ${img ? `<img src="${img}" style="width:50px;height:50px;object-fit:cover;border-radius:4px" />` : ""}
            <div><strong>${item.product?.name || "Product"}</strong><br/><span style="color:#666">SKU: ${item.product?.sku || "N/A"}</span></div>
          </div>
        </td>
        <td style="padding:10px;border-bottom:1px solid #eee;text-align:center">${item.quantity}</td>
        <td style="padding:10px;border-bottom:1px solid #eee;text-align:right">${formatCurrency(item.price)}</td>
        <td style="padding:10px;border-bottom:1px solid #eee;text-align:right">${formatCurrency(item.total || item.price * item.quantity)}</td>
      </tr>`;
    }).join("");

    const addr = order.shippingAddress || {};
    w.document.write(`
      <html><head><title>Invoice ${order.orderNumber}</title>
      <style>
        body{font-family:Arial,sans-serif;padding:40px;color:#333}
        .header{display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #1a1a2e;padding-bottom:20px;margin-bottom:20px}
        .brand{font-size:24px;font-weight:bold;color:#1a1a2e;letter-spacing:2px}
        .total-row{font-size:18px;font-weight:bold;text-align:right;padding:10px 0;border-top:2px solid #1a1a2e}
      </style></head><body>
      <div class="header">
        <div class="brand">LUXE TRESS</div>
        <div style="text-align:right"><h2>INVOICE</h2><p>${order.orderNumber}</p><p>${formatDate(order.createdAt)}</p></div>
      </div>
      <div style="display:flex;justify-content:space-between;margin-bottom:30px">
        <div><h4>Shipping To</h4><p>${addr.firstName || ""} ${addr.lastName || ""}</p><p>${addr.address1 || ""}</p><p>${addr.city || ""}, ${addr.state || ""} ${addr.postalCode || ""}</p><p>${addr.country || ""}</p></div>
        <div style="text-align:right"><h4>Payment</h4><p>${order.paymentMethod || "N/A"}</p><p>Status: ${order.paymentStatus}</p></div>
      </div>
      <table style="width:100%;border-collapse:collapse">
        <thead><tr style="background:#f8f9fa"><th style="padding:10px;text-align:left">Item</th><th style="padding:10px;text-align:center">Qty</th><th style="padding:10px;text-align:right">Price</th><th style="padding:10px;text-align:right">Total</th></tr></thead>
        <tbody>${itemsHtml}</tbody>
      </table>
      <div style="margin-top:10px">
        <div style="display:flex;justify-content:space-between;padding:5px 0"><span>Subtotal</span><span>${formatCurrency(order.subtotal)}</span></div>
        ${order.discountAmount > 0 ? `<div style="display:flex;justify-content:space-between;padding:5px 0"><span>Discount</span><span style="color:green">-${formatCurrency(order.discountAmount)}</span></div>` : ""}
        <div style="display:flex;justify-content:space-between;padding:5px 0"><span>Shipping</span><span>${order.shippingAmount === 0 ? "Free" : formatCurrency(order.shippingAmount)}</span></div>
        <div style="display:flex;justify-content:space-between;padding:5px 0"><span>Tax</span><span>${formatCurrency(order.taxAmount)}</span></div>
        <div class="total-row"><span>TOTAL</span> &nbsp; ${formatCurrency(order.total)}</div>
      </div>
      <div style="margin-top:40px;text-align:center;color:#666;font-size:12px">
        <p>Thank you for your purchase!</p>
        <p>Luxe Tress | support@luxetress.com</p>
      </div>
      </body></html>`);
    w.document.close();
    w.print();
  };

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <p className="text-muted-foreground">Order not found</p>
      </div>
    );
  }

  const user = order.user || {};
  const customerName = user.firstName || user.lastName
    ? `${user.firstName || ""} ${user.lastName || ""}`.trim()
    : "Customer";
  const items = order.items || [];
  const status = (order.status || "").toLowerCase();
  const paymentStatus = (order.paymentStatus || "").toLowerCase();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold tracking-tight">Order {order.orderNumber}</h1>
              <Badge variant="secondary" className={getStatusColor(status)}>
                {status.replace(/_/g, " ").replace(/\b\w/g, (c: string) => c.toUpperCase())}
              </Badge>
            </div>
            <p className="text-muted-foreground">
              Placed on {formatDate(order.createdAt)}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={printInvoice}>
            <Printer className="mr-2 h-4 w-4" />
            Print Invoice
          </Button>
          {status === "pending" && (
            <>
              <Button variant="default" size="sm" disabled={updating} className="bg-emerald-600 hover:bg-emerald-700 text-white" onClick={() => updateStatus("CONFIRMED")}>
                {updating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <CheckCircle className="mr-2 h-4 w-4" />}
                Approve Order
              </Button>
              <Button variant="destructive" size="sm" disabled={updating} onClick={() => updateStatus("CANCELLED")}>
                <XCircle className="mr-2 h-4 w-4" />
                Reject
              </Button>
            </>
          )}
          {status === "confirmed" && (
            <Button variant="default" size="sm" disabled={updating} className="bg-blue-600 hover:bg-blue-700 text-white" onClick={() => updateStatus("PROCESSING")}>
              {updating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Mark Processing
            </Button>
          )}
          {status === "processing" && (
            <Button variant="default" size="sm" disabled={updating} className="bg-violet-600 hover:bg-violet-700 text-white" onClick={() => updateStatus("SHIPPED")}>
              {updating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Truck className="mr-2 h-4 w-4" />}
              Mark Shipped
            </Button>
          )}
          {status === "shipped" && (
            <Button variant="default" size="sm" disabled={updating} className="bg-amber-600 hover:bg-amber-700 text-white" onClick={() => updateStatus("DELIVERED")}>
              {updating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <CheckCircle className="mr-2 h-4 w-4" />}
              Mark Delivered
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5" />
                Order Items ({items.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {items.map((item: any) => {
                  const productName = item.product?.name || "Product";
                  const image = item.product?.images?.[0]?.url;
                  return (
                    <div key={item.id} className="flex items-center gap-4 rounded-lg border p-4">
                      <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-muted">
                        {image ? (
                          <img src={image} alt={productName} className="h-full w-full object-cover"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = `https://placehold.co/64x64/f3f4f6/6b7280?text=${encodeURIComponent(productName.charAt(0))}`;
                            }}
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-xs text-muted-foreground">
                            IMG
                          </div>
                        )}
                      </div>
                      <div className="flex-1">
                        <p className="font-medium">{productName}</p>
                        <p className="text-sm text-muted-foreground">
                          Qty: {item.quantity} x {formatCurrency(item.price)}
                        </p>
                      </div>
                      <p className="font-medium">{formatCurrency(item.total || item.price * item.quantity)}</p>
                    </div>
                  );
                })}

                <Separator />

                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span>{formatCurrency(order.subtotal)}</span>
                  </div>
                  {order.discountAmount > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Discount</span>
                      <span className="text-green-600">-{formatCurrency(order.discountAmount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Shipping</span>
                    <span>{order.shippingAmount === 0 ? "Free" : formatCurrency(order.shippingAmount)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Tax</span>
                    <span>{formatCurrency(order.taxAmount)}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between font-semibold">
                    <span>Total</span>
                    <span>{formatCurrency(order.total)}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Order Notes</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <Textarea
                  placeholder="Add internal notes about this order..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                />
                <Button size="sm" onClick={saveNotes} disabled={savingNotes}>
                  {savingNotes ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                  Save Notes
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                Payment Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Method</span>
                <span>{order.paymentMethod || "N/A"}</span>
              </div>
              <div className="flex justify-between text-sm items-center">
                <span className="text-muted-foreground">Status</span>
                <Badge variant="secondary" className={getStatusColor(paymentStatus)}>
                  {paymentStatus.replace(/_/g, " ").replace(/\b\w/g, (c: string) => c.toUpperCase())}
                </Badge>
              </div>
              {paymentStatus === "pending" && (
                <Button
                  size="sm"
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
                  disabled={updating}
                  onClick={() => updatePaymentStatus("PAID")}
                >
                  {updating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <CheckCircle className="mr-2 h-4 w-4" />}
                  Mark as Paid
                </Button>
              )}
              {order.trackingNumber && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Tracking</span>
                  <span className="font-mono text-xs">{order.trackingNumber}</span>
                </div>
              )}
            </CardContent>
          </Card>

          {order.shippingAddress && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5" />
                  Shipping Address
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-sm text-muted-foreground">
                  <p className="font-medium text-foreground">
                    {order.shippingAddress.firstName} {order.shippingAddress.lastName}
                  </p>
                  <p>{order.shippingAddress.address1}</p>
                  {order.shippingAddress.address2 && <p>{order.shippingAddress.address2}</p>}
                  <p>
                    {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
                    {order.shippingAddress.postalCode}
                  </p>
                  <p>{order.shippingAddress.country}</p>
                  {order.shippingAddress.phone && (
                    <p className="mt-2">{order.shippingAddress.phone}</p>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Customer</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <p className="font-medium">{customerName}</p>
                <p className="text-sm text-muted-foreground">{user.email || ""}</p>
                {user.phone && <p className="text-sm text-muted-foreground">{user.phone}</p>}
              </div>
              {user.id && (
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full"
                  onClick={() => router.push(`/customers/${user.id}`)}
                >
                  View Customer
                </Button>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
