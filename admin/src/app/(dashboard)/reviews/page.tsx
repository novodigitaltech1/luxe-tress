"use client";

import { useState } from "react";
import { Star, Check, X, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatDateTime, getInitials, getStatusColor } from "@/lib/utils";

const mockReviews = [
  {
    id: "r1",
    customer: { id: "c1", name: "Sarah Johnson", email: "sarah@email.com" },
    product: { id: "p1", name: "Silk Hair Extensions - 20 inch" },
    rating: 5,
    title: "Absolutely love these!",
    comment: "These extensions are amazing quality. They blend perfectly with my natural hair and the silk texture is so smooth. Will definitely be ordering more!",
    status: "approved",
    isVerifiedPurchase: true,
    createdAt: "2026-01-16T10:30:00Z",
  },
  {
    id: "r2",
    customer: { id: "c2", name: "Emily Chen", email: "emily@email.com" },
    product: { id: "p2", name: "Body Wave Bundle - 18 inch" },
    rating: 4,
    title: "Great quality",
    comment: "Beautiful waves that hold well. Only giving 4 stars because the color was slightly different from the photos. Overall very happy with the purchase.",
    status: "pending",
    isVerifiedPurchase: true,
    createdAt: "2026-01-15T14:20:00Z",
  },
  {
    id: "r3",
    customer: { id: "c3", name: "Maria Garcia", email: "maria@email.com" },
    product: { id: "p3", name: "Deep Curly Frontal" },
    rating: 5,
    title: "Perfect frontal",
    comment: "The lace is so thin and undetectable. The curls are gorgeous and bouncy. This is the best frontal I've ever purchased.",
    status: "pending",
    isVerifiedPurchase: true,
    createdAt: "2026-01-14T09:15:00Z",
  },
  {
    id: "r4",
    customer: { id: "c4", name: "Jessica Williams", email: "jessica@email.com" },
    product: { id: "p4", name: "Straight Lace Closure" },
    rating: 3,
    title: "Decent but not perfect",
    comment: "The closure is okay but the hair tends to tangle after a few weeks. Expected better quality for the price.",
    status: "rejected",
    isVerifiedPurchase: false,
    createdAt: "2026-01-13T16:45:00Z",
  },
  {
    id: "r5",
    customer: { id: "c5", name: "Amanda Brown", email: "amanda@email.com" },
    product: { id: "p1", name: "Silk Hair Extensions - 20 inch" },
    rating: 5,
    title: "Best purchase ever!",
    comment: "I've been buying hair extensions for years and these are by far the best. No shedding, no tangling, and they hold curl beautifully.",
    status: "approved",
    isVerifiedPurchase: true,
    createdAt: "2026-01-12T11:00:00Z",
  },
];

export default function ReviewsPage() {
  const [statusFilter, setStatusFilter] = useState("all");
  const [reviews, setReviews] = useState(mockReviews);

  const filteredReviews = statusFilter === "all"
    ? reviews
    : reviews.filter((r) => r.status === statusFilter);

  const updateStatus = (id: string, status: string) => {
    setReviews(reviews.map((r) => (r.id === id ? { ...r, status } : r)));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Reviews</h1>
          <p className="text-muted-foreground">Manage customer reviews</p>
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[160px]">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Reviews</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="approved">Approved</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-4">
        {filteredReviews.map((review) => (
          <Card key={review.id}>
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex gap-4">
                  <Avatar className="h-10 w-10">
                    <AvatarFallback className="bg-primary/10 text-xs text-primary">
                      {getInitials(review.customer.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-medium">{review.customer.name}</p>
                      {review.isVerifiedPurchase && (
                        <Badge variant="secondary" className="bg-green-100 text-green-800">
                          Verified Purchase
                        </Badge>
                      )}
                      <Badge variant="secondary" className={getStatusColor(review.status)}>
                        {review.status.charAt(0).toUpperCase() + review.status.slice(1)}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      for {review.product.name}
                    </p>
                    <div className="mt-1 flex items-center gap-1">
                      {Array.from({ length: 5 }, (_, i) => (
                        <Star
                          key={i}
                          className={`h-4 w-4 ${
                            i < review.rating
                              ? "fill-yellow-400 text-yellow-400"
                              : "text-gray-300"
                          }`}
                        />
                      ))}
                      <span className="ml-1 text-sm text-muted-foreground">
                        {formatDateTime(review.createdAt)}
                      </span>
                    </div>
                    <h3 className="mt-2 font-medium">{review.title}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{review.comment}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {review.status === "pending" && (
                    <>
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-green-600"
                        onClick={() => updateStatus(review.id, "approved")}
                      >
                        <Check className="mr-1 h-4 w-4" />
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-destructive"
                        onClick={() => updateStatus(review.id, "rejected")}
                      >
                        <X className="mr-1 h-4 w-4" />
                        Reject
                      </Button>
                    </>
                  )}
                  {review.status === "approved" && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-destructive"
                      onClick={() => updateStatus(review.id, "rejected")}
                    >
                      <X className="mr-1 h-4 w-4" />
                      Reject
                    </Button>
                  )}
                  {review.status === "rejected" && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-green-600"
                      onClick={() => updateStatus(review.id, "approved")}
                    >
                      <Check className="mr-1 h-4 w-4" />
                      Approve
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
