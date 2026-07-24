"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Settings, User as UserIcon, Lock, ShieldCheck, Mail, Phone, Calendar } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useAuth } from "@/hooks/useAuth";
import { authApi } from "@/lib/api";
import { toast } from "@/components/ui/Toaster";
import { formatDate } from "@/lib/utils";

// Define schemas locally or use parts of validator schemas for better validation
const profileInfoSchema = z.object({
  firstName: z.string().min(1, "First name is required").max(50, "First name is too long"),
  lastName: z.string().min(1, "Last name is required").max(50, "Last name is too long"),
  email: z.string().min(1, "Email is required").email("Please enter a valid email address"),
  phone: z.string().optional(),
});

const passwordChangeSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: z
      .string()
      .min(8, "New password must be at least 8 characters")
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
        "Password must contain at least one uppercase letter, one lowercase letter, and one number"
      ),
    confirmPassword: z.string().min(1, "Confirm password is required"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type ProfileInfoFormData = z.infer<typeof profileInfoSchema>;
type PasswordChangeFormData = z.infer<typeof passwordChangeSchema>;

export default function SettingsPage() {
  const { user, updateProfile, isLoading: authLoading } = useAuth();
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);

  const {
    register: registerProfile,
    handleSubmit: handleProfileSubmit,
    reset: resetProfile,
    formState: { errors: profileErrors },
  } = useForm<ProfileInfoFormData>({
    resolver: zodResolver(profileInfoSchema),
  });

  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    reset: resetPassword,
    formState: { errors: passwordErrors },
  } = useForm<PasswordChangeFormData>({
    resolver: zodResolver(passwordChangeSchema),
  });

  // Pre-populate profile form when user info loads
  useEffect(() => {
    if (user) {
      resetProfile({
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone || "",
      });
    }
  }, [user, resetProfile]);

  const onProfileSubmit = async (data: ProfileInfoFormData) => {
    setIsUpdatingProfile(true);
    try {
      await updateProfile(data);
      toast("Profile updated successfully!", "success");
    } catch (err: any) {
      toast(err.message || "Failed to update profile", "error");
    } finally {
      setIsUpdatingProfile(false);
    }
  };

  const onPasswordSubmit = async (data: PasswordChangeFormData) => {
    setIsUpdatingPassword(true);
    try {
      const response = await authApi.changePassword({
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      });
      if (response.success) {
        toast("Password changed successfully!", "success");
        resetPassword({
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        });
      } else {
        toast(response.message || "Failed to change password", "error");
      }
    } catch (err: any) {
      toast(err.message || "Failed to change password", "error");
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  if (authLoading && !user) {
    return (
      <div className="space-y-6">
        <div className="h-6 w-1/4 animate-pulse rounded bg-[hsl(var(--muted))]" />
        <div className="grid gap-6 md:grid-cols-2">
          <div className="h-96 animate-pulse rounded-lg bg-[hsl(var(--muted))]" />
          <div className="h-96 animate-pulse rounded-lg bg-[hsl(var(--muted))]" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold">Account Settings</h1>
        <p className="mt-1 text-sm text-[hsl(var(--muted-foreground))]">
          Manage your profile details and security settings
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Profile Information Form */}
        <div className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-2 border-b border-[hsl(var(--border))] pb-3">
            <UserIcon className="h-5 w-5 text-[hsl(var(--primary))]" />
            <h2 className="font-serif text-xl font-bold">Profile Details</h2>
          </div>

          <form onSubmit={handleProfileSubmit(onProfileSubmit)} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="First Name"
                placeholder="John"
                error={profileErrors.firstName?.message}
                {...registerProfile("firstName")}
              />
              <Input
                label="Last Name"
                placeholder="Doe"
                error={profileErrors.lastName?.message}
                {...registerProfile("lastName")}
              />
            </div>

            <Input
              label="Email Address"
              type="email"
              placeholder="john.doe@example.com"
              error={profileErrors.email?.message}
              {...registerProfile("email")}
            />

            <Input
              label="Phone Number"
              placeholder="e.g. +1 123 456 7890"
              error={profileErrors.phone?.message}
              {...registerProfile("phone")}
            />

            {user?.createdAt && (
              <p className="text-xs text-[hsl(var(--muted-foreground))] flex items-center gap-1.5 pt-1">
                <Calendar className="h-3.5 w-3.5" />
                Member since {formatDate(user.createdAt)}
              </p>
            )}

            <div className="pt-4 flex justify-end">
              <Button type="submit" variant="gold" size="sm" isLoading={isUpdatingProfile}>
                Save Profile
              </Button>
            </div>
          </form>
        </div>

        {/* Password Reset Form */}
        <div className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-2 border-b border-[hsl(var(--border))] pb-3">
            <Lock className="h-5 w-5 text-[hsl(var(--primary))]" />
            <h2 className="font-serif text-xl font-bold">Security & Password</h2>
          </div>

          <form onSubmit={handlePasswordSubmit(onPasswordSubmit)} className="space-y-4">
            <Input
              label="Current Password"
              type="password"
              placeholder="••••••••"
              error={passwordErrors.currentPassword?.message}
              {...registerPassword("currentPassword")}
            />

            <Input
              label="New Password"
              type="password"
              placeholder="••••••••"
              error={passwordErrors.newPassword?.message}
              {...registerPassword("newPassword")}
            />

            <Input
              label="Confirm New Password"
              type="password"
              placeholder="••••••••"
              error={passwordErrors.confirmPassword?.message}
              {...registerPassword("confirmPassword")}
            />

            <div className="pt-4 flex justify-end">
              <Button type="submit" variant="gold" size="sm" isLoading={isUpdatingPassword}>
                Change Password
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
