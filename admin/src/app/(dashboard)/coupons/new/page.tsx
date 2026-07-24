"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const couponSchema = z.object({
  code: z.string().min(1, "Code is required"),
  description: z.string().min(1, "Description is required"),
  type: z.enum(["percentage", "fixed", "free_shipping"]),
  value: z.number().min(0, "Value must be 0 or greater"),
  minimumOrderAmount: z.number().optional(),
  usageLimit: z.number().optional(),
  startsAt: z.string().min(1, "Start date is required"),
  expiresAt: z.string().optional(),
  isActive: z.boolean().default(true),
});

type CouponFormData = z.infer<typeof couponSchema>;

export default function NewCouponPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<CouponFormData>({
    resolver: zodResolver(couponSchema),
    defaultValues: {
      code: "",
      description: "",
      type: "percentage",
      value: 0,
      minimumOrderAmount: undefined,
      usageLimit: undefined,
      startsAt: new Date().toISOString().split("T")[0],
      expiresAt: "",
      isActive: true,
    },
  });

  const couponType = watch("type");

  const onSubmit = async (data: CouponFormData) => {
    setIsLoading(true);
    try {
      console.log("Creating coupon:", data);
      await new Promise((resolve) => setTimeout(resolve, 1000));
      router.push("/coupons");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Create Coupon</h1>
          <p className="text-muted-foreground">Create a new discount coupon</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <Card>
          <CardHeader>
            <CardTitle>Coupon Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="code">Coupon Code *</Label>
                <Input id="code" {...register("code")} placeholder="e.g., SAVE20" className="uppercase" />
                {errors.code && (
                  <p className="text-sm text-destructive">{errors.code.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label>Coupon Type *</Label>
                <Select
                  value={watch("type")}
                  onValueChange={(value) => setValue("type", value as "percentage" | "fixed" | "free_shipping")}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="percentage">Percentage Discount</SelectItem>
                    <SelectItem value="fixed">Fixed Amount Discount</SelectItem>
                    <SelectItem value="free_shipping">Free Shipping</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description *</Label>
              <Textarea id="description" {...register("description")} placeholder="Describe the coupon" rows={2} />
              {errors.description && (
                <p className="text-sm text-destructive">{errors.description.message}</p>
              )}
            </div>

            {couponType !== "free_shipping" && (
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="value">
                    {couponType === "percentage" ? "Percentage" : "Amount"} *
                  </Label>
                  <Input
                    id="value"
                    type="number"
                    step="0.01"
                    {...register("value", { valueAsNumber: true })}
                    placeholder={couponType === "percentage" ? "20" : "50"}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="minimumOrderAmount">Minimum Order Amount</Label>
                  <Input
                    id="minimumOrderAmount"
                    type="number"
                    step="0.01"
                    {...register("minimumOrderAmount", { valueAsNumber: true })}
                    placeholder="0.00"
                  />
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="usageLimit">Usage Limit</Label>
                <Input
                  id="usageLimit"
                  type="number"
                  {...register("usageLimit", { valueAsNumber: true })}
                  placeholder="Unlimited"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="startsAt">Start Date *</Label>
                <Input id="startsAt" type="date" {...register("startsAt")} />
                {errors.startsAt && (
                  <p className="text-sm text-destructive">{errors.startsAt.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="expiresAt">Expiry Date</Label>
                <Input id="expiresAt" type="date" {...register("expiresAt")} />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Switch
                id="isActive"
                checked={watch("isActive")}
                onCheckedChange={(checked) => setValue("isActive", checked)}
              />
              <Label htmlFor="isActive">Active</Label>
            </div>
          </CardContent>
        </Card>

        <div className="mt-6 flex justify-end gap-4">
          <Button type="button" variant="outline" onClick={() => router.back()}>
            Cancel
          </Button>
          <Button type="submit" disabled={isLoading}>
            {isLoading ? "Creating..." : "Create Coupon"}
          </Button>
        </div>
      </form>
    </div>
  );
}
