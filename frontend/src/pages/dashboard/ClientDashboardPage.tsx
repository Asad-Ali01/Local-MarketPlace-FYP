import React from 'react';
import { useNavigate } from 'react-router';
import { Alert, Skeleton } from 'antd';
import {
  ShoppingBag,
  Clock,
  CheckCircle2,
  Wallet,
  Search,
  MessageCircle,
  Heart,
  Package,
  ArrowRight,
  RefreshCw,
} from 'lucide-react';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

import { useGetClientDashboardQuery } from '@/features/dashboard/dashboardApi';
import OrderActivityChart from '../../components/dashboard/client/OrderActivityChart';
import SpendingOverviewChart from '../../components/dashboard/client/SpendingOverviewChart';
import { formatPKR } from '../../components/dashboard/provider/RecentOrders';

const ClientDashboardPage = () => {
  const navigate = useNavigate();

  const { data, isLoading, isError, refetch } = useGetClientDashboardQuery();

  const dashboard = data?.data;
  const stats = dashboard?.stats;
  const recentOrders = dashboard?.recentOrders ?? [];
  const monthlyStats = dashboard?.monthlyStats ?? [];

  const formatStatus = (status: string) =>
    status.replaceAll('_', ' ').replace(/\b\w/g, (char) => char.toUpperCase());

  const getStatusVariant = (
    status: string,
  ): 'default' | 'secondary' | 'destructive' | 'outline' => {
    switch (status) {
      case 'completed':
        return 'default';
      case 'cancelled':
        return 'destructive';
      case 'pending':
        return 'secondary';
      default:
        return 'outline';
    }
  };

  const statCards = [
    {
      title: 'Total Orders',
      value: stats?.totalOrders ?? 0,
      icon: ShoppingBag,
      description: 'All your orders',
    },
    {
      title: 'Active Orders',
      value: stats?.activeOrders ?? 0,
      icon: Clock,
      description: 'Currently in progress',
    },
    {
      title: 'Completed',
      value: stats?.completedOrders ?? 0,
      icon: CheckCircle2,
      description: 'Successfully completed',
    },
    {
      title: 'Total Spent',
      value: formatPKR(stats?.totalSpent ?? 0),
      icon: Wallet,
      description: 'On completed orders',
    },
  ];

  const quickActions = [
    {
      title: 'Find a Service',
      description: 'Explore available services',
      icon: Search,
      path: '/client/categories',
    },
    {
      title: 'Message a Provider',
      description: 'Continue your conversations',
      icon: MessageCircle,
      path: '/client/messages',
    },
    // {
    //   title: "View Favorites",
    //   description: "See your saved services",
    //   icon: Heart,
    //   path: "/client/favorites",
    // },
    {
      title: 'Track Orders',
      description: 'Manage your orders',
      icon: Package,
      path: '/client/orders',
    },
  ];

  if (isLoading) {
    return (
      <main className="min-h-screen bg-gray-50 p-6 md:p-8">
        <Skeleton active paragraph={{ rows: 2 }} />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-8">
          {Array.from({ length: 4 }).map((_, index) => (
            <Card key={index}>
              <CardContent className="pt-6">
                <Skeleton active paragraph={{ rows: 1 }} />
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="mt-8">
          <Skeleton active paragraph={{ rows: 5 }} />
        </div>
      </main>
    );
  }

  if (isError) {
    return (
      <main className="min-h-screen bg-gray-50 p-6 md:p-8">
        <Alert
          type="error"
          showIcon
          title="Unable to load dashboard"
          description="Something went wrong while fetching your dashboard data."
          action={<Button onClick={() => refetch()}>Retry</Button>}
        />
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="p-6 md:p-8 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-900">Welcome back!</h2>
            <p className="text-gray-500 mt-1">Manage your orders and discover new services.</p>
          </div>

          <Button
            onClick={() => navigate('/client/categories')}
            className="bg-black hover:bg-gray-800"
          >
            Browse Services
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          {statCards.map((stat) => {
            const Icon = stat.icon;

            return (
              <Card key={stat.title} className="border shadow-sm">
                <CardContent className="p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">{stat.title}</p>
                      <h3 className="text-2xl font-bold mt-2">{stat.value}</h3>
                    </div>

                    <div className="p-3 rounded-lg bg-gray-100">
                      <Icon className="h-5 w-5 text-gray-700" />
                    </div>
                  </div>

                  <p className="text-xs text-muted-foreground mt-3">{stat.description}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Recent Orders */}
          <Card className="lg:col-span-2 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle className="text-xl">Recent Orders</CardTitle>

              <Button variant="ghost" size="sm" onClick={() => navigate('/client/orders')}>
                View All
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </CardHeader>

            <CardContent>
              {recentOrders.length === 0 ? (
                <div className="py-10">
                  <div className="flex flex-col items-center text-center">
                    <Package className="h-10 w-10 text-gray-400 mb-3" />
                    <h3 className="font-semibold text-gray-800">No orders yet</h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      Explore services and place your first order.
                    </p>
                    <Button className="mt-4" onClick={() => navigate('/gigs')}>
                      Find a Service
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="divide-y">
                  {recentOrders.map((order) => (
                    <div
                      key={order._id}
                      onClick={() => navigate(`/client/orders/${order._id}`)}
                      className="py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 cursor-pointer hover:bg-gray-50 transition-colors rounded-lg px-2"
                    >
                      <div>
                        <h4 className="font-medium text-gray-900">{order.title}</h4>
                        <p className="text-sm text-gray-500 mt-1">Order #{order.orderNumber}</p>
                        <p className="text-sm font-medium text-gray-700 mt-1">
                          {formatPKR(order.price)}
                        </p>
                      </div>

                      <Badge variant={getStatusVariant(order.status)} className="w-fit">
                        {formatStatus(order.status)}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle className="text-xl">Quick Actions</CardTitle>
            </CardHeader>

            <CardContent className="space-y-3">
              {quickActions.map((action) => {
                const Icon = action.icon;

                return (
                  <button
                    key={action.title}
                    onClick={() => navigate(action.path)}
                    className="w-full flex items-center gap-3 p-3 rounded-lg border hover:bg-gray-50 transition-colors text-left"
                  >
                    <div className="p-2 rounded-lg bg-gray-100">
                      <Icon className="h-5 w-5 text-gray-700" />
                    </div>

                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">{action.title}</p>
                      <p className="text-xs text-gray-500 mt-1">{action.description}</p>
                    </div>

                    <ArrowRight className="h-4 w-4 text-gray-400" />
                  </button>
                );
              })}
            </CardContent>
          </Card>
        </div>
        {/* Dashboard Charts */}
        <div className="grid mt-10 grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <OrderActivityChart monthlyStats={monthlyStats} />

          <SpendingOverviewChart monthlyStats={monthlyStats} />
        </div>
      </main>
    </div>
  );
};

export default ClientDashboardPage;
