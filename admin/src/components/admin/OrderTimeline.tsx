"use client";

import { cn, formatDateTime } from "@/lib/utils";
import { Check, Clock, Package, Truck, CheckCircle, XCircle } from "lucide-react";

interface TimelineEvent {
  id: string;
  status: string;
  message: string;
  createdAt: string;
}

interface OrderTimelineProps {
  events: TimelineEvent[];
  currentStatus: string;
}

const statusConfig: Record<string, { icon: React.ElementType; color: string }> = {
  pending: { icon: Clock, color: "text-yellow-500" },
  processing: { icon: Package, color: "text-blue-500" },
  shipped: { icon: Truck, color: "text-purple-500" },
  delivered: { icon: CheckCircle, color: "text-green-500" },
  cancelled: { icon: XCircle, color: "text-red-500" },
  refunded: { icon: XCircle, color: "text-orange-500" },
};

const statusOrder = ["pending", "processing", "shipped", "delivered"];

export default function OrderTimeline({ events, currentStatus }: OrderTimelineProps) {
  const currentStatusIndex = statusOrder.indexOf(currentStatus);

  return (
    <div className="relative space-y-0">
      {statusOrder.map((status, index) => {
        const config = statusConfig[status];
        const Icon = config?.icon || Clock;
        const isCompleted = index <= currentStatusIndex;
        const isCurrent = status === currentStatus;
        const event = events.find((e) => e.status === status);

        return (
          <div key={status} className="relative flex gap-4 pb-8">
            {index < statusOrder.length - 1 && (
              <div
                className={cn(
                  "absolute left-[15px] top-8 h-full w-0.5",
                  isCompleted ? "bg-primary" : "bg-muted"
                )}
              />
            )}
            <div
              className={cn(
                "relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2",
                isCompleted
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-muted bg-background",
                isCurrent && "ring-4 ring-primary/20"
              )}
            >
              {isCompleted && index < currentStatusIndex ? (
                <Check className="h-4 w-4" />
              ) : (
                <Icon className="h-4 w-4" />
              )}
            </div>
            <div className="flex-1 pt-1">
              <p
                className={cn(
                  "text-sm font-medium",
                  isCompleted ? "text-foreground" : "text-muted-foreground"
                )}
              >
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </p>
              {event && (
                <>
                  <p className="text-sm text-muted-foreground">{event.message}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {formatDateTime(event.createdAt)}
                  </p>
                </>
              )}
              {!event && !isCompleted && (
                <p className="text-sm text-muted-foreground">Pending</p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
