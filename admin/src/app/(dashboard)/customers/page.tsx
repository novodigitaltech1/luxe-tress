"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Users, Mail, Phone, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import DataTable, { type Column } from "@/components/admin/DataTable";
import { formatCurrency, formatDate, getInitials } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import type { Customer } from "@/types";
import { api } from "@/lib/api";

export default function CustomersPage() {
  const router = useRouter();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<Customer | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        setLoading(true);
        const response: any = await api.getCustomers();
        const customersData = response.data || [];
        setCustomers(customersData);
      } catch (error) {
        console.error("Failed to fetch customers:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchCustomers();
  }, []);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.deleteCustomer(deleteTarget.id);
      setCustomers((prev) => prev.filter((c) => c.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (error: any) {
      const message =
        error?.message || "Failed to delete customer. They may have existing orders.";
      alert(message);
    } finally {
      setDeleting(false);
    }
  };

  const columns: Column<Customer>[] = [
    {
      key: "name",
      title: "Customer",
      sortable: true,
      render: (_, row: any) => {
        const name = `${row.firstName || ''} ${row.lastName || ''}`.trim() || row.email;
        return (
          <div className="flex items-center gap-3">
            <Avatar className="h-9 w-9">
              <AvatarFallback className="bg-primary/10 text-xs text-primary">
                {getInitials(name)}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="font-medium">{name}</p>
              <p className="text-xs text-muted-foreground">{row.email}</p>
            </div>
          </div>
        );
      },
    },
    {
      key: "ordersCount",
      title: "Orders",
      sortable: true,
      render: (_, row: any) => <span className="font-medium">{row.orders?.length || 0}</span>,
    },
    {
      key: "createdAt",
      title: "Joined",
      sortable: true,
      render: (value) => (
        <span className="text-muted-foreground">{value ? formatDate(value as string) : "N/A"}</span>
      ),
    },
    {
      key: "isActive",
      title: "Status",
      sortable: true,
      render: (value) => (
        <Badge variant={value ? "default" : "destructive"}>
          {value ? "Active" : "Inactive"}
        </Badge>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Customers</h1>
          <p className="text-muted-foreground">Manage your customer base</p>
        </div>
        <Button variant="outline" onClick={async () => {
          const csv = await api.exportCustomers();
          const blob = new Blob([csv], { type: "text/csv" });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a"); a.href = url; a.download = "customers.csv"; a.click();
          URL.revokeObjectURL(url);
        }}>
          <Download className="mr-2 h-4 w-4" />
          Export CSV
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center p-8">Loading...</div>
      ) : (
        <DataTable
          data={customers}
          columns={columns}
          searchable
          searchPlaceholder="Search customers..."
          searchKeys={["firstName", "lastName", "email"]}
          onView={(row) => router.push(`/customers/${row.id}`)}
          onDelete={(row) => setDeleteTarget(row)}
          pageSize={10}
        />
      )}

      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Customer</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete{" "}
              <strong>
                {deleteTarget
                  ? `${(deleteTarget as any).firstName || ""} ${(deleteTarget as any).lastName || ""}`.trim() ||
                    deleteTarget.email
                  : ""}
              </strong>
              ? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleting}
              className="bg-destructive text-white hover:bg-destructive/90"
            >
              {deleting ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
