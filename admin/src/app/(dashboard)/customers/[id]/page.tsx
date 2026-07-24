"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft, Mail, Phone, Calendar, ShoppingBag, DollarSign } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { formatCurrency, formatDate, getInitials, getStatusColor } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

const mockCustomer = {
  id: "c1",
  name: "Sarah Johnson",
  email: "sarah@email.com",
  phone: "+1 555-0123",
  ordersCount: 5,
  totalSpent: 1250.00,
  lastOrderDate: "2026-01-15",
  addresses: [
    { id: "a1", firstName: "Sarah", lastName: "Johnson", address1: "123 Main Street", address2: "Apt 4B", city: "New York", state: "NY", zipCode: "10001", country: "United States", phone: "+1 555-0123", isDefault: true },
  ],
  createdAt: "2025-06-15",
};

const mockOrders = [
  { id: "o1", orderNumber: "LT-7K3X2A", total: 323.99, status: "delivered", date: "2026-01-15", items: 3 },
  { id: "o2", orderNumber: "LT-5B2A1Z", total: 189.50, status: "delivered", date: "2025-12-20", items: 2 },
  { id: "o3", orderNumber: "LT-3C4D5E", total: 449.00, status: "delivered", date: "2025-11-15", items: 4 },
  { id: "o4", orderNumber: "LT-1F2G3H", total: 149.99, status: "delivered", date: "2025-09-10", items: 1 },
  { id: "o5", orderNumber: "LT-9I0J1K", total: 137.52, status: "delivered", date: "2025-07-25", items: 2 },
];

export default function CustomerDetailPage() {
  const router = useRouter();
  const customer = mockCustomer;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{customer.name}</h1>
          <p className="text-muted-foreground">Customer details and order history</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex flex-col items-center text-center">
                <Avatar className="h-20 w-20">
                  <AvatarFallback className="bg-primary/10 text-xl text-primary">
                    {getInitials(customer.name)}
                  </AvatarFallback>
                </Avatar>
                <h2 className="mt-4 text-xl font-semibold">{customer.name}</h2>
                <p className="text-sm text-muted-foreground">{customer.email}</p>
              </div>

              <Separator className="my-6" />

              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">{customer.email}</span>
                </div>
                {customer.phone && (
                  <div className="flex items-center gap-3">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">{customer.phone}</span>
                  </div>
                )}
                <div className="flex items-center gap-3">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">Joined {formatDate(customer.createdAt)}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Statistics</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShoppingBag className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">Total Orders</span>
                </div>
                <span className="font-semibold">{customer.ordersCount}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">Total Spent</span>
                </div>
                <span className="font-semibold">{formatCurrency(customer.totalSpent)}</span>
              </div>
            </CardContent>
          </Card>

          {customer.addresses.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Default Address</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-sm text-muted-foreground">
                  <p>{customer.addresses[0].address1}</p>
                  {customer.addresses[0].address2 && <p>{customer.addresses[0].address2}</p>}
                  <p>
                    {customer.addresses[0].city}, {customer.addresses[0].state}{" "}
                    {customer.addresses[0].zipCode}
                  </p>
                  <p>{customer.addresses[0].country}</p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Order History</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {mockOrders.map((order) => (
                  <div
                    key={order.id}
                    className="flex items-center justify-between rounded-lg border p-4 transition-colors hover:bg-muted/30 cursor-pointer"
                    onClick={() => router.push(`/orders/${order.id}`)}
                  >
                    <div className="flex items-center gap-4">
                      <div>
                        <p className="font-medium text-primary">{order.orderNumber}</p>
                        <p className="text-sm text-muted-foreground">{order.date}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-sm text-muted-foreground">{order.items} items</span>
                      <span className="font-medium">{formatCurrency(order.total)}</span>
                      <Badge variant="secondary" className={getStatusColor(order.status)}>
                        {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
