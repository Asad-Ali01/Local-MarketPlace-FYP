
import {
  Avatar,
  Card,
  Empty,
  Pagination,
  Rate,
  Skeleton,
  Typography,
  Alert,
} from "antd";
import { UserOutlined } from "@ant-design/icons";
import { useState } from "react";
import {
  useGetProviderReviewsQuery,
  useGetGigReviewsQuery,
} from "@/features/review/reviewApi";

const { Title, Text, Paragraph } = Typography;

interface ReviewsProps {
  providerId?: string;
  gigId?: string;
}

const Reviews = ({ providerId, gigId }: ReviewsProps) => {
  const [page, setPage] = useState(1);
  const limit = 5;

  // Exactly one ID must be provided
  const isProvider = Boolean(providerId);
  const isGig = Boolean(gigId);
  const isValid = isProvider !== isGig;

  // Provider reviews query
  const providerQuery = useGetProviderReviewsQuery(
    {
      providerId: providerId ?? "",
      page,
      limit,
    },
    {
      skip: !isValid || !isProvider,
    },
  );

  // Gig reviews query
  const gigQuery = useGetGigReviewsQuery(
    {
      gigId: gigId ?? "",
      page,
      limit,
    },
    {
      skip: !isValid || !isGig,
    },
  );

  // Get the active query result
  const activeQuery = isProvider ? providerQuery : gigQuery;

  const {
    data,
    isLoading,
    isFetching,
    isError,
  } = activeQuery;

  const result = data?.data;
  const reviews = result?.reviews ?? [];
  const stats = result?.stats;
  const pagination = result?.pagination;

  if (!isValid) {
    return (
      <Alert
        type="error"
        showIcon
        message="Provide either a provider ID or a gig ID, not both."
      />
    );
  }

  if (isLoading) {
    return <Skeleton active paragraph={{ rows: 8 }} />;
  }

  if (isError) {
    return (
      <Alert
        type="error"
        showIcon
        message="Unable to load reviews."
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Rating Summary */}
      <Card>
        <Title level={3}>
          {isGig ? "Gig Reviews" : "Provider Reviews"}
        </Title>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* Average Rating */}
          <div className="flex flex-col items-center justify-center">
            <Title level={1} className="!mb-1">
              {stats?.averageRating.toFixed(1) ?? "0.0"}
            </Title>

            <Rate
              disabled
              allowHalf
              value={stats?.averageRating ?? 0}
            />

            <Text type="secondary" className="mt-2">
              Based on {stats?.totalReviews ?? 0} reviews
            </Text>
          </div>

          {/* Rating Distribution */}
          <div className="space-y-3">
            {stats?.ratingDistribution.map((item) => (
              <div
                key={item.star}
                className="flex items-center gap-3"
              >
                <div className="flex w-16 shrink-0 items-center gap-1">
                  <Text>{item.star}</Text>
                  <span className="text-yellow-500">★</span>
                </div>

                <div className="h-2 flex-1 overflow-hidden rounded-full bg-gray-200">
                  <div
                    className="h-full rounded-full bg-yellow-400 transition-all"
                    style={{
                      width: `${item.percentage}%`,
                    }}
                  />
                </div>

                <Text
                  type="secondary"
                  className="w-12 text-right"
                >
                  {item.percentage}%
                </Text>
              </div>
            ))}
          </div>
        </div>
      </Card>

      {/* Individual Reviews */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <Title level={4} className="!mb-0">
            All Reviews
          </Title>

          <Text type="secondary">
            {stats?.totalReviews ?? 0} total
          </Text>
        </div>

        {reviews.length === 0 ? (
          <Card>
            <Empty description="No reviews yet" />
          </Card>
        ) : (
          reviews.map((review) => (
            <Card key={review._id}>
              <div className="flex items-start gap-3">
                <Avatar
                  size={44}
                  src={
                    typeof review.client === "object"
                      ? review.client.avatar?.url
                      : undefined
                  }
                  icon={<UserOutlined />}
                />

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Text strong>
                      {typeof review.client === "object"
                        ? review.client.name
                        : "Customer"}
                    </Text>

                    <Text type="secondary" className="text-xs">
                      {new Date(
                        review.createdAt,
                      ).toLocaleDateString()}
                    </Text>
                  </div>

                  <div className="mt-1">
                    <Rate
                      disabled
                      value={review.rating}
                    />
                  </div>

                  <Paragraph className="!mb-0 !mt-3">
                    {review.comment ||
                      "No written comment provided."}
                  </Paragraph>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <div className="flex justify-center">
          <Pagination
            current={page}
            pageSize={limit}
            total={result.stats.totalReviews}
            showSizeChanger={false}
            disabled={isFetching}
            onChange={setPage}
          />
        </div>
      )}
    </div>
  );
};

export default Reviews;
