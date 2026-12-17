
import {
  Alert,
  Skeleton,

} from "antd";



import {
  BriefcaseBusiness,
  ClipboardList,
  CheckCircle2,
  Wallet,
  Star,
  TrendingUp,
  FileText,
  Package,
} from "lucide-react";

import {
  Card,
  CardContent,
} from "@/components/ui/card";

import { Button } from "@/components/ui/button";    

import { useGetProviderDashboardQuery } from "@/features/dashboard/dashboardApi";
import RecentOrders from "../../components/dashboard/provider/RecentOrders";
import StatCard from "../../components/dashboard/provider/StatCard";
import MonthlyPerformance from "../../components/dashboard/provider/MonthlyPerformance";
import RecentProposals from "../../components/dashboard/provider/RecentProposals";

export default function ProviderDashboardPage() {
  const {
    data,
    isLoading,
    isError,
    refetch,
  } = useGetProviderDashboardQuery();

  const dashboard = data?.data;

  const stats = dashboard?.stats;

  const recentOrders = dashboard?.recentOrders ?? [];

  const recentProposals = dashboard?.recentProposals ?? [];

  const monthlyStats = dashboard?.monthlyStats ?? [];

  if (isLoading) {
    return (
      <div className="space-y-6 p-6">
        <Skeleton active paragraph={{ rows: 1 }} />

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Card key={index}>
              <CardContent className="p-5">
                <Skeleton active paragraph={{ rows: 2 }} />
              </CardContent>
            </Card>
          ))}
        </div>

        <Skeleton active paragraph={{ rows: 8 }} />
      </div>
    );
  }

  if (isError || !dashboard || !stats) {
    return (
      <div className="p-6">
        <Alert
          type="error"
          showIcon
          message="Unable to load provider dashboard"
          description="Something went wrong while fetching your dashboard data."
          action={
            <Button variant="outline" size="sm" onClick={() => refetch()}>
              Retry
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6 lg:p-8">
      {/* Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">
            Provider Dashboard
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Track your performance, orders, proposals, and earnings.
          </p>
        </div>

        <Button onClick={() => refetch()} variant="outline">
          <TrendingUp className="mr-2 h-4 w-4" />
          Refresh Dashboard
        </Button>
      </div>

      {/* Statistics */}
      <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Published Gigs"
          value={stats.totalGigs}
          icon={<BriefcaseBusiness size={22} />}
          description="Your active published gigs"
        />

        <StatCard
          title="Total Orders"
          value={stats.totalOrders}
          icon={<ClipboardList size={22} />}
          description="All orders received"
        />

        <StatCard
          title="Active Orders"
          value={stats.activeOrders}
          icon={<Package size={22} />}
          description="Orders currently in progress"
        />

        <StatCard
          title="Completed Orders"
          value={stats.completedOrders}
          icon={<CheckCircle2 size={22} />}
          description="Successfully completed orders"
        />

        <StatCard
          title="Total Earnings"
          value={stats.totalEarnings}
          prefix="Rs. "
          icon={<Wallet size={22} />}
          description="From completed orders"
        />

        <StatCard
          title="Average Rating"
          value={stats.averageRating}
          icon={<Star size={22} />}
          precision={1}
          description="Your average customer rating"
        />

        <StatCard
          title="Total Reviews"
          value={stats.totalReviews}
          icon={<FileText size={22} />}
          description="Reviews received from clients"
        />
      </div>

      {/* Charts */}
      <div className="mb-8">
        <MonthlyPerformance monthlyStats={monthlyStats} />
      </div>

      {/* Recent orders */}
      <div className="mb-8">
        <RecentOrders orders={recentOrders} />
      </div>

      {/* Recent proposals */}
      <RecentProposals proposals={recentProposals} />
    </div>
  );
}
