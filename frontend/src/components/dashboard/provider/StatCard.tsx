
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Statistic } from "antd";
interface StatCardProps {
  title: string;
  value: number;
  icon: React.ReactNode;
  prefix?: string;
  precision?: number;
  description: string;
}

function StatCard({
  title,
  value,
  icon,
  prefix,
  precision = 0,
  description,
}: StatCardProps) {
  return (
    <Card className="border border-gray-200 shadow-sm">
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-medium text-gray-500">
              {title}
            </p>

            <Statistic
              value={value}
              prefix={prefix}
              precision={precision}
              valueStyle={{
                fontSize: 26,
                fontWeight: 700,
                color: "#111827",
              }}
            />

            <p className="mt-2 text-xs text-gray-500">
              {description}
            </p>
          </div>

          <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
            {icon}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default StatCard;