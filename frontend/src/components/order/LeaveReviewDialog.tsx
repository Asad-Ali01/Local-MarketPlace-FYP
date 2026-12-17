
import { useState } from "react";
import {
  Modal,
  Rate,
  Input,
  Typography,
  message,
} from "antd";
import { Star, MessageSquareText } from "lucide-react";
import { useCreateReviewMutation } from "@/features/review/reviewApi";



const { TextArea } = Input;
const { Text } = Typography;

interface LeaveReviewDialogProps {
  open: boolean;
  orderId: string;
  onClose: () => void;
  onSuccess?: () => void;
}

const LeaveReviewDialog = ({
  open,
  orderId,
  onClose,
  onSuccess,
}: LeaveReviewDialogProps) => {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");

  const [createReview, { isLoading }] =
    useCreateReviewMutation();

  const handleSubmit = async () => {
    if (rating < 1 || rating > 5) {
      message.info("Please select a rating.");
      return;
    }

    try {
      await createReview({
        orderId,
        data: {
          rating,
          comment: comment.trim(),
        },
      }).unwrap();

      message.success("Review submitted successfully!");

      setRating(0);
      setComment("");

      onSuccess?.();
      onClose();
    } catch (error: any) {
      message.error(
        error?.data?.message || "Failed to submit review."
      );
    }
  };

  const handleClose = () => {
    if (isLoading) return;

    setRating(0);
    setComment("");
    onClose();
  };

  return (
    <Modal
      title={
        <div className="flex items-center gap-2">
          <Star className="h-5 w-5 text-yellow-500" />
          <span>Leave a Review</span>
        </div>
      }
      open={open}
      centered
      onCancel={handleClose}
      onOk={handleSubmit}
      okText="Submit Review"
      cancelText="Cancel"
      confirmLoading={isLoading}
      okButtonProps={{
        disabled: rating === 0 || isLoading,
      }}
      cancelButtonProps={{
        disabled: isLoading,
      }}
      destroyOnHidden
    >
      <div className="space-y-5 py-3">
        <div className="rounded-lg bg-yellow-50 p-3 dark:bg-yellow-950/30">
          <Text className="text-sm">
            Share your experience with this provider.
            Your feedback helps other clients make better decisions.
          </Text>
        </div>

        {/* Star Rating */}
        <div className="space-y-2">
          <Text strong>
            Your Rating <span className="text-red-500">*</span>
          </Text>

          <div className="flex flex-col gap-2">
            <Rate
              value={rating}
              onChange={setRating}
              disabled={isLoading}
            />

            <Text type="secondary" className="text-xs">
              {rating === 0
                ? "Select a rating from 1 to 5 stars."
                : [
                    "",
                    "Poor",
                    "Fair",
                    "Good",
                    "Very Good",
                    "Excellent",
                  ][rating]}
            </Text>
          </div>
        </div>

        {/* Review Comment */}
        <div className="space-y-2">
          <Text strong>
            Your Feedback (Optional)
          </Text>

          <TextArea
            rows={4}
            maxLength={1000}
            showCount
            placeholder="Describe your experience with the provider..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            disabled={isLoading}
          />
        </div>
      </div>
    </Modal>
  );
};

export default LeaveReviewDialog;
