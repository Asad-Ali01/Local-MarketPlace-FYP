
import { useState } from "react";
import { useParams, useNavigate } from "react-router";
import {
  Alert,
  Avatar,
  Button,
  Card,
  Empty,
  Input,
  Rate,
  Skeleton,
  Space,
  Typography,
  message,
} from "antd";
import { StarFilled, UserOutlined } from "@ant-design/icons";
import { useCreateReviewMutation, useGetOrderReviewsQuery } from "@/features/review/reviewApi";



const { Title, Text, Paragraph } = Typography;
const { TextArea } = Input;

const OrderReview = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();

  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");

  const {
    data,
    isLoading,
    isError,
    refetch,
  } = useGetOrderReviewsQuery(orderId!, {
    skip: !orderId,
  });

  const [createReview, { isLoading: isCreating }] =
    useCreateReviewMutation();

  const review = data?.data ?? null;

  const handleSubmit = async () => {
    if (!rating) {
      message.error("Please select a rating.");
      return;
    }

    try {
      await createReview({
        orderId: orderId!,
        data: {
          rating,
          comment: comment.trim(),
        },
      }).unwrap();

      message.success("Review submitted successfully!");
      setRating(0);
      setComment("");
      refetch();
    } catch (error: any) {
      message.error(
        error?.data?.message || "Failed to submit review."
      );
    }
  };

  if (isLoading) {
    return <Skeleton active />;
  }

  if (isError) {
    return (
      <Alert
        type="error"
        showIcon
        message="Unable to load this order's review."
      />
    );
  }

  return (
    <div >
      <div>
        <Title level={2}>Order Review</Title>
        <Text type="secondary">
          View or submit feedback for this order.
        </Text>
      </div>

      {review ? (
        <Card>
          <Space direction="vertical" size="middle" className="w-full">
            <div>
              <Text type="secondary">Customer rating</Text>
              <div className="mt-2">
                <Rate disabled value={review.rating} />
                <Text strong className="ml-3">
                  {review.rating}/5
                </Text>
              </div>
            </div>

            <div>
              <Text type="secondary">Review comment</Text>
              <Paragraph className="mt-2">
                {review.comment || "No written comment provided."}
              </Paragraph>
            </div>

            <div className="flex items-center gap-3">
              <Avatar
                src={
           review.client.avatar?.url
                }
                icon={<UserOutlined />}
              />
              <div>
                <Text strong>
                  {typeof review.client === "object"
                    ? review.client.name
                    : "Customer"}
                </Text>
                <br />
                <Text type="secondary">
                  {new Date(review.createdAt).toLocaleDateString()}
                </Text>
              </div>
            </div>
          </Space>
        </Card>
      ) : (
        <Card>
          <Space direction="vertical" size="large" className="w-full">
            <div>
              <Title level={4}>Share your experience</Title>
              <Text type="secondary">
                How would you rate the service provided?
              </Text>
            </div>

            <div>
              <Text strong>Your rating</Text>
              <div className="mt-2">
                <Rate
                  value={rating}
                  onChange={setRating}
                />
              </div>
            </div>

            <div>
              <Text strong>Your feedback</Text>
              <TextArea
                className="mt-2"
                rows={5}
                maxLength={1000}
                showCount
                placeholder="Tell others about your experience..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              />
            </div>

            <Button
              type="primary"
              block
              loading={isCreating}
              onClick={handleSubmit}
            >
              Submit Review
            </Button>
          </Space>
        </Card>
      )}

      <Button onClick={() => navigate(-1)}>
        Go Back
      </Button>
    </div>
  );
};

export default OrderReview;
