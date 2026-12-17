import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { IProviderDashboardOrder } from '@/types/dashboard.types';
import type { OrderStatus } from '@/types/order.types';
import { formatDate } from '@/utils/proposal.utils';
import {
  Alert,
  Empty,
  Skeleton,
  Statistic,
  Table,
  Tag,
  Tooltip,
} from "antd";
import type { ColumnsType } from 'antd/es/table';
import { ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router';
export const formatPKR = (amount: number) =>
  new Intl.NumberFormat('en-PK', {
    style: 'currency',
    currency: 'PKR',
    maximumFractionDigits: 0,
  }).format(amount);

const orderStatusColors: Record<OrderStatus, string> = {
  pending: 'orange',
  in_progress: 'blue',
  delivered: 'purple',
  completed: 'success',
  cancelled: 'error',
  revision: 'warning',
};
function RecentOrders({ orders }: { orders: IProviderDashboardOrder[] }) {
  const navigate = useNavigate();

  const columns: ColumnsType<IProviderDashboardOrder> = [
    {
      title: 'Order',
      dataIndex: 'orderNumber',
      key: 'orderNumber',
      render: (value: string) => <span className="font-medium text-gray-800">#{value}</span>,
    },
    {
      title: 'Project',
      dataIndex: 'title',
      key: 'title',
      render: (title: string) => <span className="font-medium text-gray-700">{title}</span>,
    },
    {
      title: 'Price',
      dataIndex: 'price',
      key: 'price',
      render: (price: number) => <span className="font-semibold">{formatPKR(price)}</span>,
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: OrderStatus) => (
        <Tag color={orderStatusColors[status]}>{status.replace('_', ' ').toUpperCase()}</Tag>
      ),
    },
    {
      title: 'Date',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (date: string) => formatDate(date),
    },
    {
      title: 'Action',
      key: 'action',
      render: (_, record) => (
        <Tooltip title="View order details">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate(`/provider/orders/${record._id}`)}
          >
            View
            <ArrowRight className="ml-1 h-4 w-4" />
          </Button>
        </Tooltip>
      ),
    },
  ];

  return (
    <Card className="border border-gray-200 shadow-sm">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg">Recent Orders</CardTitle>

        <Button variant="outline" size="sm" onClick={() => navigate('/provider/orders')}>
          View All
        </Button>
      </CardHeader>

      <CardContent>
        {orders.length === 0 ? (
          <Empty description="No orders yet" />
        ) : (
          <Table
            rowKey="_id"
            columns={columns}
            dataSource={orders}
            pagination={false}
            scroll={{ x: 750 }}
            size="middle"
          />
        )}
      </CardContent>
    </Card>
  );
}
export default RecentOrders;