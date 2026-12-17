
import { useState } from "react";
import { Modal, Input, Typography, message, Button, Tooltip } from "antd";
import { MessageSquareWarning } from "lucide-react";

const { TextArea } = Input;
const { Text } = Typography;

interface RequestRevisionDialogProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (feedback: string) => void;
  isSubmitting?: boolean;
}

const RequestRevisionDialog = ({
  open,
  onClose,
  onSubmit,
  isSubmitting = false,
}: RequestRevisionDialogProps) => {
  const [feedback, setFeedback] = useState("");

  const trimmedFeedback = feedback.trim();
  const isInvalid = trimmedFeedback.length < 10;

  const handleSubmit = () => {
    if (isInvalid) {
      message.info("Reason must be at least 10 characters.");
      return;
    }

    onSubmit(trimmedFeedback);
  };

  const handleClose = () => {
    if (isSubmitting) return;

    setFeedback("");
    onClose();
  };

  return (
    <Modal
      title={
        <div className="flex items-center gap-2">
          <MessageSquareWarning className="h-5 w-5 text-orange-500" />
          <span>Request Revision</span>
        </div>
      }
      open={open}
      centered
      onCancel={handleClose}
      onOk={handleSubmit}
      footer={[
        <Button
          key="cancel"
          onClick={handleClose}
          disabled={isSubmitting}
        >
          Cancel
        </Button>,

        <Tooltip
          key="submit-tooltip"
          title={
            isInvalid
              ? "Please enter at least 10 characters."
              : ""
          }
        >
          <span>
            <Button
              type="primary"
              loading={isSubmitting}
              disabled={isInvalid || isSubmitting}
              onClick={handleSubmit}
            >
              Submit Revision Request
            </Button>
          </span>
        </Tooltip>,
      ]}
      destroyOnHidden
    >
      <div className="space-y-4 py-3">
        <div className="rounded-lg bg-orange-50 p-3 dark:bg-orange-950/30">
          <Text className="text-sm">
            Please clearly explain what needs to be changed or improved.
            The provider will receive your feedback and can submit the
            revised work.
          </Text>
        </div>

        <div className="space-y-2">
          <Text strong>
            Revision Feedback <span className="text-red-500">*</span>
          </Text>

          <TextArea
            rows={5}
            maxLength={1000}
            showCount
            placeholder="Explain what needs to be corrected..."
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            disabled={isSubmitting}
          />

          {isInvalid && feedback.length > 0 && (
            <Text type="secondary" className="text-xs">
              Minimum 10 characters required.
            </Text>
          )}
        </div>
      </div>
    </Modal>
  );
};

export default RequestRevisionDialog;
