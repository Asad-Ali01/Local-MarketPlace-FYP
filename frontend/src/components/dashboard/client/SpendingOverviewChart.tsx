
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import type { IMonthlyStats } from "@/types/dashboard.types";

interface SpendingOverviewChartProps {
  monthlyStats: IMonthlyStats[];
}

const SpendingOverviewChart = ({
  monthlyStats,
}: SpendingOverviewChartProps) => {
  const formatPKR = (amount: number) =>
    new Intl.NumberFormat("en-PK", {
      style: "currency",
      currency: "PKR",
      notation: "compact",
      maximumFractionDigits: 1,
    }).format(amount);

  const chartData = monthlyStats.map((item) => ({
    ...item,
    month: new Date(`${item.month}-01T00:00:00`).toLocaleDateString(
      "en-US",
      { month: "short" }
    ),
  }));

  return (
    <Card className="shadow-sm">
      <CardHeader>
        <CardTitle className="text-lg">
          Spending Overview
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Monthly spending on completed orders
        </p>
      </CardHeader>

      <CardContent>
        <div className="h-[280px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={chartData}
              margin={{ top: 10, right: 15, left: 5, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
              />

              <XAxis
                dataKey="month"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12 }}
              />

              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12 }}
                tickFormatter={(value) => formatPKR(Number(value))}
              />

              <Tooltip
                formatter={(value) => [
                  formatPKR(Number(value)),
                  "Spent",
                ]}
              />

              <Line
                type="monotone"
                dataKey="totalSpent"
                name="Spending"
                stroke="#16a34a"
                strokeWidth={3}
                dot={{ r: 4, fill: "#16a34a" }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
};

export default SpendingOverviewChart;
