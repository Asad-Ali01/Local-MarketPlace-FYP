
import OrderCard from "@/components/order/OrderCard";
import { useGetAllOrdersQuery } from "@/features/order/orderApi";
import { Package, Loader2 } from "lucide-react";



interface OrdersPageProps {
  role: "client" | "provider";
}

const OrdersPage = ({ role }: OrdersPageProps) => {
  const { data, isLoading, isError } = useGetAllOrdersQuery();

  // Adjust this according to your ApiResponse structure
  const orders = data?.data || [];

  if (isLoading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="py-16 text-center">
        <p className="font-medium text-destructive">
          Failed to load orders.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4 md:p-6">

      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          My Orders
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage and track all your marketplace orders.
        </p>
      </div>

      {/* Orders count */}
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Package className="h-4 w-4" />
        {orders.length} {orders.length === 1 ? "Order" : "Orders"}
      </div>

      {/* Orders */}
      {orders.length > 0 ? (
        <div className="space-y-4">
          {orders.map((order: any) => (
            <OrderCard
              key={order._id}
              order={order}
              role={role}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed py-16 text-center">
          <Package className="mb-4 h-12 w-12 text-muted-foreground" />

          <h3 className="text-lg font-semibold">
            No orders yet
          </h3>

          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            Your orders will appear here once a proposal has been accepted.
          </p>
        </div>
      )}

    </div>
  );
};

export default OrdersPage;
