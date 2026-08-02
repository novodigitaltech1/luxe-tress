"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  CreditCard,
  Banknote,
  Building2,
  Lock,
  CheckCircle,
  ArrowLeft,
  Truck,
  ShoppingBag,
  MapPin,
  Plus,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Breadcrumbs } from "@/components/common/Breadcrumbs";
import { useCart } from "@/hooks/useCart";
import { useAuth } from "@/hooks/useAuth";
import { ordersApi, addressesApi } from "@/lib/api";
import { formatPrice, getImageUrl, cn } from "@/lib/utils";
import { toast } from "@/components/ui/Toaster";
import type { Address } from "@/types";

const US_STATES = [
  "AL","AK","AZ","AR","CA","CO","CT","DE","FL","GA","HI","ID","IL","IN","IA",
  "KS","KY","LA","ME","MD","MA","MI","MN","MS","MO","MT","NE","NV","NH","NJ",
  "NM","NY","NC","ND","OH","OK","OR","PA","RI","SC","SD","TN","TX","UT","VT",
  "VA","WA","WV","WI","WY",
];

const COUNTRIES = ["United States", "Canada", "United Kingdom"];

const SHIPPING_METHODS = [
  { id: "standard", name: "Standard Shipping", description: "5-7 business days", price: 9.99 },
  { id: "express", name: "Express Shipping", description: "2-3 business days", price: 19.99 },
];

const PAYMENT_METHODS = [
  { id: "card", name: "Credit / Debit Card", icon: CreditCard, description: "Pay securely with Stripe" },
  { id: "cod", name: "Cash on Delivery", icon: Banknote, description: "Pay when you receive" },
  { id: "bank", name: "Bank Transfer", icon: Building2, description: "Direct bank transfer" },
];

interface ShippingForm {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address1: string;
  address2: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

interface FormErrors {
  [key: string]: string;
}

export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotal, tax, shipping, total, clearCart } = useCart();
  const { user, isAuthenticated } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderComplete, setOrderComplete] = useState(false);
  const [orderNumber, setOrderNumber] = useState("");

  const [shippingMethod, setShippingMethod] = useState("standard");
  const [paymentMethod, setPaymentMethod] = useState("card");
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});

  const [form, setForm] = useState<ShippingForm>({
    firstName: user?.firstName || "",
    lastName: user?.lastName || "",
    email: user?.email || "",
    phone: "",
    address1: "",
    address2: "",
    city: "",
    state: "",
    postalCode: "",
    country: "United States",
  });

  const [savedAddresses, setSavedAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string>("new");
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [addressesLoading, setAddressesLoading] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) return;
    setAddressesLoading(true);
    addressesApi
      .getAll()
      .then((res) => {
        if (res.success && Array.isArray(res.data)) {
          setSavedAddresses(res.data);
          const defaultAddr = res.data.find((a: Address) => a.isDefault);
          if (defaultAddr) {
            setSelectedAddressId(defaultAddr.id);
            fillFormFromAddress(defaultAddr);
          } else if (res.data.length > 0) {
            setSelectedAddressId(res.data[0].id);
            fillFormFromAddress(res.data[0]);
          }
        }
      })
      .catch(() => {})
      .finally(() => setAddressesLoading(false));
  }, [isAuthenticated]);

  const fillFormFromAddress = (addr: Address) => {
    setForm((prev) => ({
      ...prev,
      firstName: addr.firstName || prev.firstName,
      lastName: addr.lastName || prev.lastName,
      phone: addr.phone || prev.phone,
      address1: addr.address1,
      address2: addr.address2 || "",
      city: addr.city,
      state: addr.state,
      postalCode: addr.postalCode,
      country: addr.country || "United States",
    }));
  };

  const handleAddressSelect = (id: string) => {
    setSelectedAddressId(id);
    if (id === "new") {
      setShowAddressForm(true);
      return;
    }
    const addr = savedAddresses.find((a) => a.id === id);
    if (addr) {
      setShowAddressForm(false);
      fillFormFromAddress(addr);
    }
  };

  const shippingCost =
    shippingMethod === "express"
      ? 19.99
      : subtotal > 100
        ? 0
        : 9.99;
  const orderTotal = subtotal + tax + shippingCost;

  const updateForm = (field: keyof ShippingForm, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const validate = (): boolean => {
    const newErrors: FormErrors = {};
    if (!form.firstName.trim()) newErrors.firstName = "First name is required";
    if (!form.lastName.trim()) newErrors.lastName = "Last name is required";
    if (!form.phone.trim()) newErrors.phone = "Phone number is required";
    else if (form.phone.replace(/\D/g, "").length < 10)
      newErrors.phone = "Phone must be at least 10 digits";
    if (!form.address1.trim()) newErrors.address1 = "Address is required";
    if (!form.city.trim()) newErrors.city = "City is required";
    if (!form.state.trim()) newErrors.state = "State is required";
    if (!form.postalCode.trim()) newErrors.postalCode = "Postal code is required";
    if (!form.country.trim()) newErrors.country = "Country is required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handlePlaceOrder = async () => {
    if (items.length === 0) {
      toast("Your cart is empty", "error");
      return;
    }
    if (!validate()) {
      toast("Please fill in all required fields", "error");
      return;
    }
    if (!isAuthenticated) {
      toast("Please log in to place an order", "error");
      router.push("/login?redirect=/checkout");
      return;
    }

    setIsSubmitting(true);
    try {
      const orderData = {
        shippingAddress: {
          firstName: form.firstName,
          lastName: form.lastName,
          address1: form.address1,
          address2: form.address2 || undefined,
          city: form.city,
          state: form.state,
          postalCode: form.postalCode,
          country: form.country,
          phone: form.phone,
        },
        billingAddress: {
          firstName: form.firstName,
          lastName: form.lastName,
          address1: form.address1,
          address2: form.address2 || undefined,
          city: form.city,
          state: form.state,
          postalCode: form.postalCode,
          country: form.country,
          phone: form.phone,
        },
        paymentMethod,
        shippingMethod,
        notes: notes || undefined,
        items: items.map((item) => ({
          productId: item.productId,
          variantId: item.variantId || undefined,
          quantity: item.quantity,
          price: item.price,
        })),
        subtotal,
        tax,
        shipping: shippingCost,
        total: orderTotal,
      };

      const response = await ordersApi.create(orderData);
      if (response.success && response.data) {
        setOrderNumber(response.data.orderNumber || response.data.id);
        setOrderComplete(true);
        await clearCart();
        toast("Order placed successfully!", "success");
      } else {
        toast("Failed to place order. Please try again.", "error");
      }
    } catch {
      toast("Failed to place order. Please try again.", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (orderComplete) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-2xl flex-col items-center justify-center px-4 py-16 text-center">
        <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-green-500/10">
          <CheckCircle className="h-10 w-10 text-green-500" />
        </div>
        <h1 className="mb-2 font-serif text-3xl font-bold">Order Confirmed!</h1>
        <p className="mb-2 text-[hsl(var(--muted-foreground))]">
          Thank you for your purchase. Your order has been placed.
        </p>
        {orderNumber && (
          <p className="mb-6 text-sm">
            Order number:{" "}
            <span className="font-mono font-semibold">{orderNumber}</span>
          </p>
        )}
        <p className="mb-8 text-sm text-[hsl(var(--muted-foreground))]">
          You will receive an email confirmation at{" "}
          <span className="font-medium">{form.email}</span>
        </p>
        <div className="flex gap-3">
          <Link href="/products">
            <Button variant="gold">Continue Shopping</Button>
          </Link>
          <Link href="/account/orders">
            <Button variant="outline">View Orders</Button>
          </Link>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto flex min-h-[50vh] max-w-7xl flex-col items-center justify-center px-4 py-16">
        <ShoppingBag className="mb-4 h-16 w-16 text-[hsl(var(--muted-foreground))]" />
        <h1 className="mb-2 font-serif text-3xl font-bold">Your Cart is Empty</h1>
        <p className="mb-6 text-[hsl(var(--muted-foreground))]">
          Add some items to your cart before checking out.
        </p>
        <Link href="/products">
          <Button variant="gold">Start Shopping</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Cart", href: "/cart" },
          { label: "Checkout" },
        ]}
      />

      <div className="mb-8 flex items-center justify-between">
        <h1 className="font-serif text-3xl font-bold">Checkout</h1>
        <Link
          href="/cart"
          className="flex items-center gap-1 text-sm text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--primary))]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Cart
        </Link>
      </div>

      {!isAuthenticated && (
        <div className="mb-6 rounded-lg border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-400">
          You are not logged in.{" "}
          <Link href="/login?redirect=/checkout" className="font-semibold underline">
            Log in
          </Link>{" "}
          to place an order, or you will be redirected during checkout.
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Left Column - Forms */}
        <div className="space-y-8 lg:col-span-2">
          {/* Shipping Address */}
          <section className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6">
            <h2 className="mb-4 text-lg font-semibold">Shipping Address</h2>

            {savedAddresses.length > 0 && (
              <div className="mb-4 space-y-2">
                {savedAddresses.map((addr) => (
                  <label
                    key={addr.id}
                    className={cn(
                      "flex cursor-pointer items-start gap-3 rounded-lg border p-4 transition-all",
                      selectedAddressId === addr.id
                        ? "border-[hsl(var(--primary))] bg-[hsl(var(--primary))]/5"
                        : "border-[hsl(var(--border))] hover:border-[hsl(var(--muted-foreground))]"
                    )}
                  >
                    <input
                      type="radio"
                      name="savedAddress"
                      value={addr.id}
                      checked={selectedAddressId === addr.id}
                      onChange={() => handleAddressSelect(addr.id)}
                      className="mt-0.5 h-4 w-4 accent-[hsl(var(--primary))]"
                    />
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[hsl(var(--muted-foreground))]" />
                    <div className="flex-1 text-sm">
                      <p className="font-medium">
                        {addr.firstName} {addr.lastName}
                        {addr.isDefault && (
                          <span className="ml-2 rounded-full bg-[hsl(var(--primary))]/10 px-2 py-0.5 text-xs text-[hsl(var(--primary))]">
                            Default
                          </span>
                        )}
                      </p>
                      <p className="text-[hsl(var(--muted-foreground))]">
                        {addr.address1}
                        {addr.address2 ? `, ${addr.address2}` : ""}
                      </p>
                      <p className="text-[hsl(var(--muted-foreground))]">
                        {addr.city}, {addr.state} {addr.postalCode}
                      </p>
                      <p className="text-[hsl(var(--muted-foreground))]">{addr.country}</p>
                    </div>
                  </label>
                ))}

                <label
                  className={cn(
                    "flex cursor-pointer items-center gap-3 rounded-lg border p-4 transition-all",
                    selectedAddressId === "new"
                      ? "border-[hsl(var(--primary))] bg-[hsl(var(--primary))]/5"
                      : "border-[hsl(var(--border))] hover:border-[hsl(var(--muted-foreground))]"
                  )}
                >
                  <input
                    type="radio"
                    name="savedAddress"
                    value="new"
                    checked={selectedAddressId === "new"}
                    onChange={() => handleAddressSelect("new")}
                    className="h-4 w-4 accent-[hsl(var(--primary))]"
                  />
                  <Plus className="h-4 w-4 text-[hsl(var(--muted-foreground))]" />
                  <span className="text-sm font-medium">Use a new address</span>
                </label>
              </div>
            )}

            {(savedAddresses.length === 0 || showAddressForm || selectedAddressId === "new") && (
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="First Name"
                  value={form.firstName}
                  onChange={(e) => updateForm("firstName", e.target.value)}
                  error={errors.firstName}
                  placeholder="Jane"
                />
                <Input
                  label="Last Name"
                  value={form.lastName}
                  onChange={(e) => updateForm("lastName", e.target.value)}
                  error={errors.lastName}
                  placeholder="Smith"
                />
                <div className="sm:col-span-2">
                  <Input
                    label="Address Line 1"
                    value={form.address1}
                    onChange={(e) => updateForm("address1", e.target.value)}
                    error={errors.address1}
                    placeholder="123 Main Street"
                  />
                </div>
                <div className="sm:col-span-2">
                  <Input
                    label="Address Line 2 (Optional)"
                    value={form.address2}
                    onChange={(e) => updateForm("address2", e.target.value)}
                    placeholder="Apt, suite, unit, etc."
                  />
                </div>
                <Input
                  label="City"
                  value={form.city}
                  onChange={(e) => updateForm("city", e.target.value)}
                  error={errors.city}
                  placeholder="New York"
                />
                <div>
                  <label className="mb-1.5 block text-sm font-medium">
                    State
                  </label>
                  <select
                    value={form.state}
                    onChange={(e) => updateForm("state", e.target.value)}
                    className={cn(
                      "flex h-10 w-full rounded-md border bg-transparent px-3 py-2 text-sm ring-offset-[hsl(var(--background))] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--primary))] focus-visible:ring-offset-2",
                      errors.state
                        ? "border-red-500"
                        : "border-[hsl(var(--border))]"
                    )}
                  >
                    <option value="">Select state</option>
                    {US_STATES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  {errors.state && (
                    <p className="mt-1 text-xs text-red-500">{errors.state}</p>
                  )}
                </div>
                <Input
                  label="Postal Code"
                  value={form.postalCode}
                  onChange={(e) => updateForm("postalCode", e.target.value)}
                  error={errors.postalCode}
                  placeholder="10001"
                />
                <div>
                  <label className="mb-1.5 block text-sm font-medium">
                    Country
                  </label>
                  <select
                    value={form.country}
                    onChange={(e) => updateForm("country", e.target.value)}
                    className={cn(
                      "flex h-10 w-full rounded-md border bg-transparent px-3 py-2 text-sm ring-offset-[hsl(var(--background))] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--primary))] focus-visible:ring-offset-2",
                      errors.country
                        ? "border-red-500"
                        : "border-[hsl(var(--border))]"
                    )}
                  >
                    {COUNTRIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  {errors.country && (
                    <p className="mt-1 text-xs text-red-500">{errors.country}</p>
                  )}
                </div>
              </div>
            )}
          </section>

          {/* Shipping Method */}
          <section className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6">
            <h2 className="mb-4 text-lg font-semibold">Shipping Method</h2>
            <div className="space-y-3">
              {SHIPPING_METHODS.map((method) => (
                <label
                  key={method.id}
                  className={cn(
                    "flex cursor-pointer items-center gap-4 rounded-lg border p-4 transition-all",
                    shippingMethod === method.id
                      ? "border-[hsl(var(--primary))] bg-[hsl(var(--primary))]/5"
                      : "border-[hsl(var(--border))] hover:border-[hsl(var(--muted-foreground))]"
                  )}
                >
                  <input
                    type="radio"
                    name="shipping"
                    value={method.id}
                    checked={shippingMethod === method.id}
                    onChange={() => setShippingMethod(method.id)}
                    className="h-4 w-4 accent-[hsl(var(--primary))]"
                  />
                  <Truck className="h-5 w-5 shrink-0 text-[hsl(var(--muted-foreground))]" />
                  <div className="flex-1">
                    <p className="text-sm font-medium">{method.name}</p>
                    <p className="text-xs text-[hsl(var(--muted-foreground))]">
                      {method.description}
                    </p>
                  </div>
                  <span className="text-sm font-semibold">
                    {method.price === 0 || (method.id === "standard" && subtotal > 100)
                      ? "Free"
                      : formatPrice(method.price)}
                  </span>
                </label>
              ))}
            </div>
          </section>

          {/* Payment Method */}
          <section className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6">
            <h2 className="mb-4 text-lg font-semibold">Payment Method</h2>
            <div className="space-y-3">
              {PAYMENT_METHODS.map((method) => (
                <label
                  key={method.id}
                  className={cn(
                    "flex cursor-pointer items-center gap-4 rounded-lg border p-4 transition-all",
                    paymentMethod === method.id
                      ? "border-[hsl(var(--primary))] bg-[hsl(var(--primary))]/5"
                      : "border-[hsl(var(--border))] hover:border-[hsl(var(--muted-foreground))]"
                  )}
                >
                  <input
                    type="radio"
                    name="payment"
                    value={method.id}
                    checked={paymentMethod === method.id}
                    onChange={() => setPaymentMethod(method.id)}
                    className="h-4 w-4 accent-[hsl(var(--primary))]"
                  />
                  <method.icon className="h-5 w-5 shrink-0 text-[hsl(var(--muted-foreground))]" />
                  <div className="flex-1">
                    <p className="text-sm font-medium">{method.name}</p>
                    <p className="text-xs text-[hsl(var(--muted-foreground))]">
                      {method.description}
                    </p>
                  </div>
                </label>
              ))}
            </div>
          </section>

          {/* Order Notes */}
          <section className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6">
            <h2 className="mb-4 text-lg font-semibold">Order Notes (Optional)</h2>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              maxLength={500}
              placeholder="Special delivery instructions, gift message, etc."
              className="flex w-full rounded-md border border-[hsl(var(--border))] bg-transparent px-3 py-2 text-sm ring-offset-[hsl(var(--background))] placeholder:text-[hsl(var(--muted-foreground))] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--primary))] focus-visible:ring-offset-2"
            />
            <p className="mt-1 text-xs text-[hsl(var(--muted-foreground))]">
              {notes.length}/500 characters
            </p>
          </section>
        </div>

        {/* Right Column - Order Summary */}
        <div className="lg:col-span-1">
          <div className="sticky top-28 rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6">
            <h2 className="mb-4 text-lg font-semibold">Order Summary</h2>

            <div className="mb-4 max-h-64 space-y-3 overflow-y-auto">
              {items.map((item) => (
                <div key={item.id} className="flex gap-3">
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-md bg-[hsl(var(--muted))]">
                    {item.product.images?.[0] ? (
                      <Image
                        src={getImageUrl(item.product.images[0].url)}
                        alt={item.product.name}
                        fill
                        className="object-cover"
                        sizes="64px"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <ShoppingBag className="h-5 w-5 text-[hsl(var(--muted-foreground))]" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="truncate text-sm font-medium">
                      {item.product.name}
                    </p>
                    {item.variant && (
                      <p className="text-xs text-[hsl(var(--muted-foreground))]">
                        {item.variant.name}
                      </p>
                    )}
                    <p className="text-xs text-[hsl(var(--muted-foreground))]">
                      Qty: {item.quantity}
                    </p>
                  </div>
                  <p className="shrink-0 text-sm font-medium">
                    {formatPrice(item.price * item.quantity)}
                  </p>
                </div>
              ))}
            </div>

            <div className="space-y-3 border-t border-[hsl(var(--border))] pt-4">
              <div className="flex justify-between text-sm">
                <span className="text-[hsl(var(--muted-foreground))]">
                  Subtotal
                </span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-[hsl(var(--muted-foreground))]">
                  Shipping
                </span>
                <span>
                  {shippingCost === 0 ? (
                    <span className="text-green-500">Free</span>
                  ) : (
                    formatPrice(shippingCost)
                  )}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-[hsl(var(--muted-foreground))]">
                  Estimated Tax
                </span>
                <span>{formatPrice(tax)}</span>
              </div>
              <div className="flex justify-between border-t border-[hsl(var(--border))] pt-3 text-base font-bold">
                <span>Total</span>
                <span className="text-[hsl(var(--primary))]">
                  {formatPrice(orderTotal)}
                </span>
              </div>
            </div>

            <Button
              variant="gold"
              size="lg"
              className="mt-6 w-full"
              onClick={handlePlaceOrder}
              disabled={isSubmitting}
              isLoading={isSubmitting}
            >
              <Lock className="mr-2 h-4 w-4" />
              Place Order
            </Button>

            <p className="mt-3 text-center text-xs text-[hsl(var(--muted-foreground))]">
              <Lock className="mr-1 inline h-3 w-3" />
              Secure checkout powered by Stripe
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
