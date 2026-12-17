
import { Card, Col, Row, Statistic } from "antd";

import {
  ShoppingOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  WalletOutlined,
  StarOutlined,
  CommentOutlined,
} from "@ant-design/icons";

import type { IProviderProfileStats } from "@/types/profile.types";

interface ProviderStatsProps {
  stats: IProviderProfileStats;
}

const ProviderStats = ({ stats }: ProviderStatsProps) => {
  const formatPKR = (amount: number) =>
    new Intl.NumberFormat("en-PK", {
      style: "currency",
      currency: "PKR",
      maximumFractionDigits: 0,
    }).format(amount);

  return (
    <Row gutter={[16, 16]}>
      <Col xs={12} sm={8}>
        <Card>
          <Statistic
            title="Total Orders"
            value={stats.totalOrders}
            prefix={<ShoppingOutlined />}
          />
        </Card>
      </Col>

      <Col xs={12} sm={8}>
        <Card>
          <Statistic
            title="Completed Orders"
            value={stats.completedOrders}
            prefix={<CheckCircleOutlined />}
          />
        </Card>
      </Col>

      <Col xs={12} sm={8}>
        <Card>
          <Statistic
            title="Cancelled Orders"
            value={stats.cancelledOrders}
            prefix={<CloseCircleOutlined />}
          />
        </Card>
      </Col>

      <Col xs={12} sm={8}>
        <Card>
          <Statistic
            title="Total Earnings"
            value={formatPKR(stats.totalEarnings)}
            prefix={<WalletOutlined />}
          />
        </Card>
      </Col>

      <Col xs={12} sm={8}>
        <Card>
          <Statistic
            title="Average Rating"
            value={stats.averageRating}
            precision={1}
            prefix={<StarOutlined />}
          />
        </Card>
      </Col>

      <Col xs={12} sm={8}>
        <Card>
          <Statistic
            title="Total Reviews"
            value={stats.totalReviews}
            prefix={<CommentOutlined />}
          />
        </Card>
      </Col>
    </Row>
  );
};

export default ProviderStats;
