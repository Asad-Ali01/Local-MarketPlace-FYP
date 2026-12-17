
import {
  Card,
  Col,
  Row,
  Statistic,
} from "antd";

import {
  ShoppingBag,
  CheckCircle2,
  XCircle,
  Wallet,
} from "lucide-react";

interface ClientStatsProps {
  stats: {
    totalOrders: number;
    completedOrders: number;
    cancelledOrders: number;
    totalSpent: number;
  };
}

const ClientStats = ({ stats }: ClientStatsProps) => {
  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-PK", {
      style: "currency",
      currency: "PKR",
      maximumFractionDigits: 0,
    }).format(amount);

  return (
    <Row gutter={[12, 12]}>
      <Col xs={12} sm={12}>
        <Card>
          <Statistic
            title="Total Orders"
            value={stats.totalOrders}
            prefix={<ShoppingBag size={18} />}
          />
        </Card>
      </Col>

      <Col xs={12} sm={12}>
        <Card>
          <Statistic
            title="Completed Orders"
            value={stats.completedOrders}
            prefix={<CheckCircle2 size={18} />}
          />
        </Card>
      </Col>

      <Col xs={12} sm={12}>
        <Card>
          <Statistic
            title="Cancelled Orders"
            value={stats.cancelledOrders}
            prefix={<XCircle size={18} />}
          />
        </Card>
      </Col>

      <Col xs={12} sm={12}>
        <Card>
          <Statistic
            title="Total Spent"
            value={formatCurrency(stats.totalSpent)}
            prefix={<Wallet size={18} />}
          />
        </Card>
      </Col>
    </Row>
  );
};

export default ClientStats;
