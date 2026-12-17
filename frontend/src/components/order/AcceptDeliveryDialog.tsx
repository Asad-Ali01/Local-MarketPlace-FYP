import { Modal, Typography } from "antd";

const { Text } = Typography;

interface AcceptDeliveryDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isLoading: boolean;
  submissionNumber: number;
}

const AcceptDeliveryDialog = ({
  open,
  onClose,
  onConfirm,
  isLoading,
  submissionNumber,
}: AcceptDeliveryDialogProps) => {
  return (
    <Modal
      title="Accept Delivery"
      open={open}
      centered
      onCancel={onClose}
      onOk={onConfirm}
      okText="Confirm Acceptance"
      cancelText="Cancel"
      confirmLoading={isLoading}
      okButtonProps={{ disabled: isLoading }}
      cancelButtonProps={{ disabled: isLoading }}
    >
      <div className="space-y-3 py-3">
        <Text>
          Are you sure you want to accept Submission #{submissionNumber}?
        </Text>

        <p className="text-sm text-gray-500">
          By accepting this delivery, you confirm that the provider
          has completed the requested work. The order will be marked
          as completed.
        </p>
      </div>
    </Modal>
  );
};

export default AcceptDeliveryDialog;