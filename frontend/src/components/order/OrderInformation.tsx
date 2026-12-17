
import {
  CalendarDays,
  Clock,
  Hash,
  IndianRupee,
  Package,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import type { IOrder } from "@/types/order.types";

type OrderStatus =
  | "pending"
  | "in_progress"
  | "delivered"
  | "completed"
  | "cancelled"
  | "revision";

interface OrderInformationProps {
  order: IOrder;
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
  completed: {
    label: "Completed",
    className: "bg-green-100 text-green-800 hover:bg-green-100",
  },
  cancelled: {
    label: "Cancelled",
    className: "bg-red-100 text-red-800 hover:bg-red-100",
  },
  revision: {
    label: "Revision Requested",
    className: "bg-orange-100 text-orange-800 hover:bg-orange-100",
  },
};

const formatDate = (date?: string | null) => {
  if (!date) return "Not available";

  return new Intl.DateTimeFormat("en-US", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(date));
};

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: "PKR",
    maximumFractionDigits: 0,
  }).format(amount);

const OrderInformation = ({ order }: OrderInformationProps) => {
  const status = statusConfig[order.status];

  const information = [
    {
      label: "Order ID",
      value: order.orderNumber,
      icon: Hash,
    },
    {
      label: "Estimated Duration",
      value: `${order.estimatedDuration.value} ${order.estimatedDuration.unit}`,
      icon: Clock,
    },
    {
      label: "Deadline",
      value: formatDate(order.deadline),
      icon: CalendarDays,
    },
    {
      label: "Delivery Date",
      value: formatDate(order.deliveryDate),
      icon: Package,
    },
  ];

  return (
    <Card className="rounded-2xl">
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <div className="space-y-1">
          <CardTitle className="text-lg font-semibold">
            Order Information
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Overview of your project agreement
          </p>
        </div>

        <Badge className={status.className}>
          {status.label}
        </Badge>
      </CardHeader>

      <CardContent className="space-y-5">
        {/* Agreed Price */}
        <div className="rounded-xl border bg-muted/30 p-4">
          <p className="text-sm text-muted-foreground">
            {order.budgetType === "hourly"
              ? "Agreed Hourly Rate"
              : "Agreed Price"}
          </p>

          <div className="mt-1 flex items-center gap-2">

            <span className="text-2xl font-bold tracking-tight">
              {formatCurrency(order.price)}
            </span>

            {order.budgetType === "hourly" && (
              <span className="text-sm text-muted-foreground">
                / hour
              </span>
            )}
          </div>
        </div>

        <Separator />

        {/* Order Details */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {information.map((item) => {
            const Icon = item.icon;

            return (
              <div key={item.label} className="flex items-start gap-3">
                <div className="rounded-lg bg-muted p-2">
                  <Icon className="h-4 w-4 text-muted-foreground" />
                </div>

                <div className="min-w-0 space-y-1">
                  <p className="text-xs text-muted-foreground">
                    {item.label}
                  </p>

                  <p
                    className="break-all text-sm font-medium"
                    title={item.value}
                  >
                    {item.value}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
};

export default OrderInformation;
