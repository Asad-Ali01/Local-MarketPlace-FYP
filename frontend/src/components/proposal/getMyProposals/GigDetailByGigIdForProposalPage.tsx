
import { useState } from "react";
import {
  Modal,
  Image,
  Tag,
  Typography,
  Space,
  Descriptions,
  Divider,
  Empty,
} from "antd";

import {
  Star,
  ShoppingBag,
  MapPin,
  CalendarDays,
  Tag as TagIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import type { IGig } from "@/types/gig.types";

const { Title, Text, Paragraph } = Typography;

interface GigDetailsModalProps {
  gig: IGig;
}

const GigDetailsModal = ({ gig }: GigDetailsModalProps) => {
  const [open, setOpen] = useState(false);

  const locationText = [
    gig.location?.locationName,
    gig.location?.city,
  ]
    .filter(Boolean)
    .join(", ");

  const formattedDate = new Date(gig.createdAt).toLocaleDateString(
    "en-PK",
    {
      day: "numeric",
      month: "long",
      year: "numeric",
    }
  );

  return (
    <>
      {/* Trigger Button */}
      <Button
        type="button"
        variant="outline"
        className="gap-2"
        onClick={() => setOpen(true)}
      >
        <ShoppingBag size={16} />
        View Associated Gig
      </Button>

      {/* Gig Details Modal */}
      <Modal
        title="Associated Gig Details"
        open={open}
        onCancel={() => setOpen(false)}
        footer={null}
        width={700}
        centered
        destroyOnHidden
      >
        <Space orientation="vertical" size={20} className="w-full py-3">

          {/* Header */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Tag color={gig.status === "published" ? "success" : "default"}>
                {gig.status.toUpperCase()}
              </Tag>

              {gig.category && (
                <Tag color="blue">{gig.category.name}</Tag>
              )}

              {gig.subCategory && (
                <Tag>{gig.subCategory.name}</Tag>
              )}
            </div>

            <Title level={4} className="!mb-0">
              {gig.title}
            </Title>

            <Space size={[16, 8]} wrap>
              {gig.rating > 0 && (
                <Space size={4}>
                  <Star size={15} className="fill-yellow-400 text-yellow-400" />
                  <Text strong>{gig.rating.toFixed(1)}</Text>
                  <Text type="secondary">
                    ({gig.totalReviews} reviews)
                  </Text>
                </Space>
              )}

              <Space size={4}>
                <ShoppingBag size={15} />
                <Text type="secondary">
                  {gig.totalOrders} orders
                </Text>
              </Space>

              {locationText && (
                <Space size={4}>
                  <MapPin size={15} />
                  <Text type="secondary">{locationText}</Text>
                </Space>
              )}
            </Space>
          </div>

          <Divider className="!my-0" />

          {/* Images */}
          <div className="space-y-3">
            <Title level={5} className="!mb-2">
              Gig Images
            </Title>

            {gig.images?.length ? (
              <Image.PreviewGroup>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {gig.images.map((image) => (
                    <Image
                      key={image._id}
                      src={image.url}
                      alt={gig.title}
                      className="!h-40 w-full rounded-lg object-cover"
                    //   wrapperClassName="w-full overflow-hidden rounded-lg"
                      style={{
                        height: 160,
                        objectFit: "cover",
                      }}
                    />
                  ))}
                </div>
              </Image.PreviewGroup>
            ) : (
              <Empty
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description="No gig images available"
              />
            )}
          </div>

          {/* Starting Price */}
          {gig.startingPrice != null && (
            <div className="rounded-xl border bg-gray-50 p-4">
              <Text type="secondary">Starting Price</Text>
              <Title level={3} className="!mb-0">
                PKR {gig.startingPrice.toLocaleString("en-PK")}
              </Title>
            </div>
          )}

          {/* Description */}
          <div>
            <Title level={5}>About This Gig</Title>
            <Paragraph className="!mb-0 whitespace-pre-wrap">
              {gig.description}
            </Paragraph>
          </div>

          <Divider className="!my-0" />

          {/* Gig Information */}
          <div>
            <Title level={5}>Gig Information</Title>

            <Descriptions
              bordered
              size="middle"
              column={{ xs: 1, sm: 2 }}
              items={[
                {
                  key: "category",
                  label: "Category",
                  children: gig.category?.name || "N/A",
                },
                {
                  key: "subcategory",
                  label: "Subcategory",
                  children: gig.subCategory?.name || "N/A",
                },
                {
                  key: "rating",
                  label: "Rating",
                  children: gig.rating > 0
                    ? `${gig.rating.toFixed(1)} / 5`
                    : "No ratings yet",
                },
                {
                  key: "reviews",
                  label: "Total Reviews",
                  children: gig.totalReviews,
                },
                {
                  key: "orders",
                  label: "Total Orders",
                  children: gig.totalOrders,
                },
                {
                  key: "createdAt",
                  label: "Created At",
                  children: (
                    <Space size={6}>
                      <CalendarDays size={14} />
                      {formattedDate}
                    </Space>
                  ),
                },
              ]}
            />
          </div>

          {/* Tags */}
          {gig.tags?.length > 0 && (
            <div>
              <Title level={5}>
                <Space size={8}>
                  <TagIcon size={17} />
                  Skills & Tags
                </Space>
              </Title>

              <Space size={[8, 8]} wrap>
                {gig.tags.map((tag) => (
                  <Tag key={tag} color="blue">
                    {tag}
                  </Tag>
                ))}
              </Space>
            </div>
          )}

        </Space>
      </Modal>
    </>
  );
};

export default GigDetailsModal;
