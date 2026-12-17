
import { useState } from "react";
import type { IGig } from "@/types/gig.types";
import {
  Card,
  Image,
  Rate,
  Tag,
  Typography,
  Space,
  Empty,
} from "antd";
import {
  ShoppingBag,
  MapPin,
  Star,
} from "lucide-react";

const { Title, Text, Paragraph } = Typography;

interface ProviderGigCardProps {
  gig: IGig;
}

const ProviderGigCard = ({ gig }: ProviderGigCardProps) => {
  const [imageFailed, setImageFailed] = useState(false);

  const imageUrl = gig.images?.[0]?.url;

  return (
    <Card
      hoverable
      className="h-full overflow-hidden rounded-xl"
      cover={
        imageUrl && !imageFailed ? (
          <Image
            src={imageUrl}
            alt={gig.title}
            preview={false}
            onError={() => setImageFailed(true)}
            className="!h-48 w-full object-cover"
          />
        ) : (
          <div className="flex h-48 items-center justify-center bg-gray-100">
            <Empty
              description="No image available"
            />
          </div>
        )
      }
    >
      <div className="flex h-full flex-col gap-3">
        <div>
          <Space wrap size={[6, 6]}>
            <Tag color="blue">{gig.category?.name}</Tag>
            <Tag>{gig.subCategory?.name}</Tag>
          </Space>

          <Title level={5} className="!mb-2 !mt-2">
            {gig.title}
          </Title>

          <Paragraph
            type="secondary"
            ellipsis={{ rows: 3, expandable: false }}
            className="!mb-0"
          >
            {gig.description}
          </Paragraph>
        </div>

        <div className="flex items-center justify-between">
          <Space size={4}>
            <Star size={15} className="text-yellow-500" />
            <Text strong>{gig.rating.toFixed(1)}</Text>
            <Text type="secondary">
              ({gig.totalReviews} reviews)
            </Text>
          </Space>

          <Space size={4}>
            <ShoppingBag size={15} className="text-gray-500" />
            <Text type="secondary">
              {gig.totalOrders} orders
            </Text>
          </Space>
        </div>

        {gig.location?.city && (
          <Space size={5}>
            <MapPin size={15} className="text-gray-500" />
            <Text type="secondary">{gig.location.city}</Text>
          </Space>
        )}

        <div className="mt-auto border-t pt-3">
          <Text type="secondary" className="text-xs">
            Starting price
          </Text>

          <Title level={4} className="!mb-0 !mt-1">
            {gig.startingPrice != null
              ? `PKR ${gig.startingPrice.toLocaleString()}`
              : "Price not specified"}
          </Title>
        </div>

        <div className="flex flex-wrap gap-2">
          {gig.tags?.slice(0, 4).map((tag) => (
            <Tag key={tag}>{tag}</Tag>
          ))}
        </div>
      </div>
    </Card>
  );
};

export default ProviderGigCard;
