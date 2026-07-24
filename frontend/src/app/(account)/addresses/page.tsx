"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { MapPin, Plus, Edit2, Trash2, Check, X, Building, Home, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { addressesApi } from "@/lib/api";
import { addressSchema, type AddressFormData } from "@/lib/validators";
import { toast } from "@/components/ui/Toaster";
import type { Address } from "@/types";

export default function AddressesPage() {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<AddressFormData>({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      address1: "",
      address2: "",
      city: "",
      state: "",
      postalCode: "",
      country: "United States",
      phone: "",
      isDefault: false,
      type: "shipping",
    },
  });

  const fetchAddresses = async () => {
    setIsLoading(true);
    try {
      const response = await addressesApi.getAll();
      if (response.success && response.data) {
        setAddresses(response.data);
      }
    } catch (err: any) {
      toast(err.message || "Failed to load addresses", "error");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAddresses();
  }, []);

  const handleOpenAddForm = () => {
    setEditingAddress(null);
    reset({
      firstName: "",
      lastName: "",
      address1: "",
      address2: "",
      city: "",
      state: "",
      postalCode: "",
      country: "United States",
      phone: "",
      isDefault: false,
      type: "shipping",
    });
    setIsFormOpen(true);
  };

  const handleOpenEditForm = (address: Address) => {
    setEditingAddress(address);
    reset({
      firstName: address.firstName,
      lastName: address.lastName,
      address1: address.address1,
      address2: address.address2 || "",
      city: address.city,
      state: address.state,
      postalCode: address.postalCode,
      country: address.country,
      phone: address.phone,
      isDefault: address.isDefault,
      type: address.type,
    });
    setIsFormOpen(true);
  };

  const onSubmit = async (data: AddressFormData) => {
    setIsSubmitting(true);
    try {
      if (editingAddress) {
        const response = await addressesApi.update(editingAddress.id, data);
        if (response.success) {
          toast("Address updated successfully!", "success");
          setIsFormOpen(false);
          fetchAddresses();
        }
      } else {
        const response = await addressesApi.create(data as Address);
        if (response.success) {
          toast("Address added successfully!", "success");
          setIsFormOpen(false);
          fetchAddresses();
        }
      }
    } catch (err: any) {
      toast(err.message || "Failed to save address", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this address?")) return;
    try {
      await addressesApi.delete(id);
      toast("Address deleted successfully", "success");
      fetchAddresses();
    } catch (err: any) {
      toast(err.message || "Failed to delete address", "error");
    }
  };

  const handleSetDefault = async (id: string) => {
    try {
      await addressesApi.setDefault(id);
      toast("Default address updated", "success");
      fetchAddresses();
    } catch (err: any) {
      toast(err.message || "Failed to set default address", "error");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold">Addresses</h1>
          <p className="mt-1 text-sm text-[hsl(var(--muted-foreground))]">
            Manage your shipping and billing addresses
          </p>
        </div>
        {!isFormOpen && (
          <Button variant="gold" size="sm" onClick={handleOpenAddForm}>
            <Plus className="mr-2 h-4 w-4" />
            Add New Address
          </Button>
        )}
      </div>

      {isFormOpen && (
        <div className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between border-b border-[hsl(var(--border))] pb-3">
            <h2 className="font-serif text-xl font-bold">
              {editingAddress ? "Edit Address" : "Add New Address"}
            </h2>
            <button
              onClick={() => setIsFormOpen(false)}
              className="text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="First Name"
                placeholder="John"
                error={errors.firstName?.message}
                {...register("firstName")}
              />
              <Input
                label="Last Name"
                placeholder="Doe"
                error={errors.lastName?.message}
                {...register("lastName")}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Phone Number"
                placeholder="e.g. 1234567890"
                error={errors.phone?.message}
                {...register("phone")}
              />
              <div>
                <label className="mb-1.5 block text-sm font-medium text-[hsl(var(--foreground))]">
                  Address Type
                </label>
                <select
                  className="flex h-11 w-full rounded-md border border-[hsl(var(--border))] bg-[hsl(var(--background))] px-4 py-2 text-sm text-[hsl(var(--foreground))] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--ring))] focus-visible:ring-offset-2"
                  {...register("type")}
                >
                  <option value="shipping">Shipping Address</option>
                  <option value="billing">Billing Address</option>
                </select>
              </div>
            </div>

            <Input
              label="Address Line 1"
              placeholder="Street address, P.O. box, company name"
              error={errors.address1?.message}
              {...register("address1")}
            />

            <Input
              label="Address Line 2"
              placeholder="Apartment, suite, unit, building, floor, etc. (optional)"
              error={errors.address2?.message}
              {...register("address2")}
            />

            <div className="grid gap-4 sm:grid-cols-3">
              <Input
                label="City"
                placeholder="New York"
                error={errors.city?.message}
                {...register("city")}
              />
              <Input
                label="State / Province"
                placeholder="NY"
                error={errors.state?.message}
                {...register("state")}
              />
              <Input
                label="Postal / Zip Code"
                placeholder="10001"
                error={errors.postalCode?.message}
                {...register("postalCode")}
              />
            </div>

            <Input
              label="Country"
              placeholder="United States"
              error={errors.country?.message}
              {...register("country")}
            />

            <div className="flex items-center gap-2 pt-2">
              <input
                id="isDefault"
                type="checkbox"
                className="h-4 w-4 rounded accent-[hsl(var(--primary))]"
                {...register("isDefault")}
              />
              <label htmlFor="isDefault" className="text-sm font-medium text-[hsl(var(--foreground))] cursor-pointer">
                Set as default address
              </label>
            </div>

            <div className="flex justify-end gap-3 border-t border-[hsl(var(--border))] pt-4">
              <Button type="button" variant="outline" size="sm" onClick={() => setIsFormOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="gold" size="sm" isLoading={isSubmitting}>
                Save Address
              </Button>
            </div>
          </form>
        </div>
      )}

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {Array.from({ length: 2 }).map((_, i) => (
            <div key={i} className="h-48 animate-pulse rounded-lg bg-[hsl(var(--muted))]" />
          ))}
        </div>
      ) : addresses.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2">
          {addresses.map((address) => (
            <div
              key={address.id}
              className={`relative flex flex-col rounded-lg border p-6 bg-[hsl(var(--card))] transition-all hover:shadow-sm ${
                address.isDefault ? "border-[hsl(var(--primary))]" : "border-[hsl(var(--border))]"
              }`}
            >
              {/* Type Icon & Default Badge */}
              <div className="flex items-start justify-between gap-4 mb-4">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[hsl(var(--primary))]/10 text-[hsl(var(--primary))]">
                    {address.type === "billing" ? <Building className="h-4 w-4" /> : <Home className="h-4 w-4" />}
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm capitalize">{address.type} Address</h3>
                  </div>
                </div>
                {address.isDefault && (
                  <Badge variant="gold" className="flex items-center gap-1">
                    <CheckCircle2 className="h-3 w-3" />
                    Default
                  </Badge>
                )}
              </div>

              {/* Address details */}
              <div className="flex-1 space-y-1 text-sm text-[hsl(var(--muted-foreground))]">
                <p className="font-semibold text-[hsl(var(--foreground))]">
                  {address.firstName} {address.lastName}
                </p>
                <p>{address.address1}</p>
                {address.address2 && <p>{address.address2}</p>}
                <p>
                  {address.city}, {address.state} {address.postalCode}
                </p>
                <p>{address.country}</p>
                <p className="pt-2">Phone: {address.phone}</p>
              </div>

              {/* Actions */}
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[hsl(var(--border))]/50 pt-4">
                {!address.isDefault ? (
                  <button
                    onClick={() => handleSetDefault(address.id)}
                    className="text-xs font-medium text-[hsl(var(--primary))] hover:underline"
                  >
                    Set as Default
                  </button>
                ) : (
                  <span className="text-xs text-[hsl(var(--muted-foreground))] flex items-center gap-1">
                    <Check className="h-3.5 w-3.5 text-green-600" /> Default Address
                  </span>
                )}

                <div className="flex items-center gap-3">
                  <button
                    onClick={() => handleOpenEditForm(address)}
                    className="flex items-center gap-1.5 text-xs text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]"
                    aria-label="Edit address"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(address.id)}
                    className="flex items-center gap-1.5 text-xs text-[hsl(var(--destructive))] hover:text-red-500"
                    aria-label="Delete address"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-12 text-center">
          <MapPin className="mx-auto mb-4 h-16 w-16 text-[hsl(var(--muted-foreground))]/40" />
          <h2 className="mb-2 text-xl font-semibold">No Saved Addresses</h2>
          <p className="mb-6 text-[hsl(var(--muted-foreground))] max-w-sm mx-auto">
            You don&apos;t have any saved shipping or billing addresses yet. Save one to check out faster!
          </p>
          <Button variant="gold" onClick={handleOpenAddForm}>
            <Plus className="mr-2 h-4 w-4" />
            Add Your First Address
          </Button>
        </div>
      )}
    </div>
  );
}
