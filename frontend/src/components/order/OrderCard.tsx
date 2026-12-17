
import { useNavigate } from "react-router";
import {
  ArrowRight,
  CalendarDays,
  Clock3,
  Hash,
  Wallet,
  UserRound,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import type { IOrder, OrderStatus } from "@/types/order.types";

interface OrderCardProps {
  order: IOrder;
  role: "client" | "provider";
}

const statusConfig: Record<
  OrderStatus,
  { label: string; className: string }
> = {
  pending: {
    label: "Pending",
    className: "bg-yellow-100 text-yellow-800 hover:bg-yellow-100",
  },
  in_progress: {
    label: "In Progress",
    className: "bg-blue-100 text-blue-800 hover:bg-blue-100",
  },
  delivered: {
    label: "Delivered",
    className: "bg-purple-100 text-purple-800 hover:bg-purple-100",
  },
  revision: {
    label: "Revision Requested",
    className: "bg-orange-100 text-orange-800 hover:bg-orange-100",
  },
  completed: {
    label: "Completed",
    className: "bg-green-100 text-green-800 hover:bg-green-100",
  },
  cancelled: {
    label: "Cancelled",
    className: "bg-red-100 text-red-800 hover:bg-red-100",
  },
};

const formatDate = (date?: string) => {
  if (!date) return "Not set";

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(date));
};

const formatPrice = (price: number) =>
  new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: "PKR",
    maximumFractionDigits: 0,
  }).format(price);

const OrderCard = ({ order, role }: OrderCardProps) => {
  const navigate = useNavigate();

  // Display the opposite participant
  const participant =
    role === "client" ? order.provider : order.client;

  const status = statusConfig[order.status];

  const duration = `${order.estimatedDuration.value} ${
    order.estimatedDuration.value === 1
      ? order.estimatedDuration.unit.replace(/s$/, "")
      : order.estimatedDuration.unit
  }`;

  return (
    <Card className="overflow-hidden rounded-xl border shadow-sm transition-shadow hover:shadow-md">
      <CardContent className="space-y-5 p-5">

        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h3 className="text-lg font-semibold tracking-tight">
            {order.title}
          </h3>

          <Badge className={status.className}>
            {status.label}
          </Badge>
        </div>

        {/* Participant and order number */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Avatar className="h-10 w-10">
              <AvatarImage src={participant?.avatar} />
              <AvatarFallback>
                {participant?.name?.charAt(0).toUpperCase() || (
                  <UserRound className="h-4 w-4" />
                )}
              </AvatarFallback>
            </Avatar>

            <div>
              <p className="text-sm font-semibold">
                {participant?.name || "Unknown user"}
              </p>
              <p className="text-xs text-muted-foreground">
                {role === "client" ? "Provider" : "Client"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <Hash className="h-4 w-4" />
            <span>{order.orderNumber}</span>
          </div>
        </div>

        <div className="border-t" />

        {/* Order information */}
        <div className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-4">

          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">
              Agreed price
            </p>
            <p className="text-sm font-semibold">
              {formatPrice(order.price)}
            </p>
          </div>

          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">
              Budget type
            </p>
            <p className="text-sm font-semibold capitalize">
              {order.budgetType}
            </p>
          </div>

          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">
              Estimated duration
            </p>
            <p className="flex items-center gap-1.5 text-sm font-semibold">
              <Clock3 className="h-4 w-4 text-muted-foreground" />
              {duration}
            </p>
          </div>

          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">
              Deadline
            </p>
            <p className="flex items-center gap-1.5 text-sm font-semibold">
              <CalendarDays className="h-4 w-4 text-muted-foreground" />
              {formatDate(order.deadline)}
            </p>
          </div>

        </div>

        <div className="border-t" />

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">
              Order created
            </p>
            <p className="text-sm font-medium">
              {formatDate(order.createdAt)}
            </p>
          </div>

          <Button
            onClick={() => navigate(`/${role == "client" ? "client" : "provider"}/orders/${order._id}`)}
            className="gap-2"
          >
            View Full Order
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>

      </CardContent>
    </Card>
  );
};

export default OrderCard;
