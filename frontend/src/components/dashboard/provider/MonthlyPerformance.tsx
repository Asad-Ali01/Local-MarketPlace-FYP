import type { IProviderMonthlyStats } from "@/types/dashboard.types";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Bar, CartesianGrid, ResponsiveContainer, XAxis, YAxis,  Tooltip as ChartTooltip, LineChart, BarChart, Line, } from "recharts";
import { formatPKR } from "./RecentOrders";


const formatMonth = (month: string) => {
  const [year, monthNumber] = month.split("-");

  return new Date(
    Number(year),
    Number(monthNumber) - 1,
  ).toLocaleDateString("en-US", {
    month: "short",
    year: "2-digit",
  });
};

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-PK", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

function MonthlyPerformance({
  monthlyStats,
}: {
  monthlyStats: IProviderMonthlyStats[];
}) {
  const chartData = monthlyStats.map((item) => ({
    ...item,
    monthLabel: formatMonth(item.month),
  }));

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* Orders chart */}
      <Card className="border border-gray-200 shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg">
            Monthly Orders
          </CardTitle>
          <p className="text-sm text-gray-500">
            Your order activity over the last six months
          </p>
        </CardHeader>

        <CardContent>
          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />

                <XAxis
                  dataKey="monthLabel"
                  tickLine={false}
                  axisLine={false}
                />

                <YAxis
                  allowDecimals={false}
                  tickLine={false}
                  axisLine={false}
                />

                <ChartTooltip />

                <Bar
                  dataKey="totalOrders"
                  name="Orders"
                  fill="#3b82f6"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Earnings chart */}
      <Card className="border border-gray-200 shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg">
            Monthly Earnings
          </CardTitle>
          <p className="text-sm text-gray-500">
            Earnings from completed orders
          </p>
        </CardHeader>

        <CardContent>
          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />

                <XAxis
                  dataKey="monthLabel"
                  tickLine={false}
                  axisLine={false}
                />

                <YAxis
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) =>
                    value >= 1000
                      ? `${Math.round(value / 1000)}k`
                      : value
                  }
                />

                <ChartTooltip
                  formatter={(value) => formatPKR(Number(value))}
                />

                <Line
                  type="monotone"
                  dataKey="totalEarnings"
                  name="Earnings"
                  stroke="#16a34a"
                  strokeWidth={3}
                  dot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default MonthlyPerformance;