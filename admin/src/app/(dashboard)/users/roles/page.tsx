"use client";

import { useState } from "react";
import { ArrowLeft, Plus, Shield, Save, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";

const permissionModules = [
  {
    name: "Products",
    permissions: [
      { id: "products.view", label: "View Products" },
      { id: "products.create", label: "Create Products" },
      { id: "products.edit", label: "Edit Products" },
      { id: "products.delete", label: "Delete Products" },
    ],
  },
  {
    name: "Orders",
    permissions: [
      { id: "orders.view", label: "View Orders" },
      { id: "orders.manage", label: "Manage Orders" },
      { id: "orders.refund", label: "Process Refunds" },
    ],
  },
  {
    name: "Customers",
    permissions: [
      { id: "customers.view", label: "View Customers" },
      { id: "customers.edit", label: "Edit Customers" },
    ],
  },
  {
    name: "Content",
    permissions: [
      { id: "content.view", label: "View Content" },
      { id: "content.create", label: "Create Content" },
      { id: "content.edit", label: "Edit Content" },
      { id: "content.delete", label: "Delete Content" },
    ],
  },
  {
    name: "Settings",
    permissions: [
      { id: "settings.view", label: "View Settings" },
      { id: "settings.edit", label: "Edit Settings" },
    ],
  },
  {
    name: "Users",
    permissions: [
      { id: "users.view", label: "View Users" },
      { id: "users.manage", label: "Manage Users" },
    ],
  },
];

const mockRoles = [
  {
    id: "1",
    name: "Admin",
    description: "Full access to all features",
    permissions: permissionModules.flatMap((m) => m.permissions.map((p) => p.id)),
  },
  {
    id: "2",
    name: "Manager",
    description: "Can manage products, orders, and customers",
    permissions: ["products.view", "products.create", "products.edit", "orders.view", "orders.manage", "customers.view", "customers.edit", "content.view"],
  },
  {
    id: "3",
    name: "Editor",
    description: "Can edit content and view products",
    permissions: ["products.view", "content.view", "content.create", "content.edit"],
  },
  {
    id: "4",
    name: "Viewer",
    description: "Read-only access",
    permissions: ["products.view", "orders.view", "customers.view", "content.view"],
  },
];

export default function RolesPage() {
  const [selectedRole, setSelectedRole] = useState(mockRoles[0]);
  const [selectedPermissions, setSelectedPermissions] = useState<Set<string>>(
    new Set(mockRoles[0].permissions)
  );

  const togglePermission = (id: string) => {
    const newSet = new Set(selectedPermissions);
    if (newSet.has(id)) {
      newSet.delete(id);
    } else {
      newSet.add(id);
    }
    setSelectedPermissions(newSet);
  };

  const toggleModule = (modulePermissions: { id: string }[]) => {
    const newSet = new Set(selectedPermissions);
    const allSelected = modulePermissions.every((p) => newSet.has(p.id));
    modulePermissions.forEach((p) => {
      if (allSelected) {
        newSet.delete(p.id);
      } else {
        newSet.add(p.id);
      }
    });
    setSelectedPermissions(newSet);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Roles & Permissions</h1>
          <p className="text-muted-foreground">Manage user roles and access control</p>
        </div>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Create Role
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">Roles</h2>
          {mockRoles.map((role) => (
            <div
              key={role.id}
              className={`cursor-pointer rounded-lg border p-4 transition-all hover:shadow-md ${
                selectedRole.id === role.id
                  ? "border-primary bg-primary/5"
                  : ""
              }`}
              onClick={() => {
                setSelectedRole(role);
                setSelectedPermissions(new Set(role.permissions));
              }}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Shield className="h-4 w-4 text-primary" />
                  <span className="font-medium">{role.name}</span>
                </div>
                <Badge variant="secondary">
                  {role.permissions.length} permissions
                </Badge>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">{role.description}</p>
            </div>
          ))}
        </div>

        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                {selectedRole.name} Permissions
              </CardTitle>
              <CardDescription>
                Configure which features this role can access
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {permissionModules.map((module) => {
                const allSelected = module.permissions.every((p) =>
                  selectedPermissions.has(p.id)
                );
                const someSelected = module.permissions.some((p) =>
                  selectedPermissions.has(p.id)
                );

                return (
                  <div key={module.name}>
                    <div className="flex items-center gap-3 mb-3">
                      <Checkbox
                        checked={allSelected}
                        onCheckedChange={() => toggleModule(module.permissions)}
                        className={someSelected && !allSelected ? "data-[state=checked]:bg-primary/50" : ""}
                      />
                      <h3 className="font-semibold">{module.name}</h3>
                    </div>
                    <div className="ml-8 grid grid-cols-2 gap-2">
                      {module.permissions.map((permission) => (
                        <div key={permission.id} className="flex items-center gap-2">
                          <Checkbox
                            checked={selectedPermissions.has(permission.id)}
                            onCheckedChange={() => togglePermission(permission.id)}
                          />
                          <Label className="text-sm font-normal cursor-pointer">
                            {permission.label}
                          </Label>
                        </div>
                      ))}
                    </div>
                    {module !== permissionModules[permissionModules.length - 1] && (
                      <Separator className="mt-6" />
                    )}
                  </div>
                );
              })}

              <div className="flex justify-end gap-2 pt-4">
                {selectedRole.name !== "Admin" && (
                  <Button variant="outline" className="text-destructive">
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete Role
                  </Button>
                )}
                <Button>
                  <Save className="mr-2 h-4 w-4" />
                  Save Permissions
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
