
import { useRespondToDeadlineExtensionMutation } from "@/features/order/orderApi";
import type { IDeadlineExtension } from "@/types/order.types";
import { Button, Descriptions, Modal, Typography, message } from "antd";
import dayjs from "dayjs";

const { Text, Paragraph } = Typography;

interface DeadlineExtensionResponseDialogProps {
  open: boolean;
  onClose: () => void;
  orderId: string;
  extension: IDeadlineExtension | null;
}

const DeadlineExtensionResponseDialog = ({
  open,
  onClose,
  orderId,
  extension,
}: DeadlineExtensionResponseDialogProps) => {
  const [
    respondToDeadlineExtension,
    { isLoading },
  ] = useRespondToDeadlineExtensionMutation();

  const handleResponse = async (
    status: "approved" | "rejected",
  ) => {
    if (!extension) return;

    try {
      await respondToDeadlineExtension({
        orderId,
        extensionId: extension._id,
        data: { status },
      }).unwrap();

      message.success(
        status === "approved"
          ? "Deadline extension approved successfully"
          : "Deadline extension rejected successfully",
      );

      onClose();
    } catch (error) {
      message.error("Failed to respond to the deadline extension");
    }
  };

  return (
    <Modal
      title="Review Deadline Extension"
      open={open}
      centered
      onCancel={onClose}
      footer={[
        <Button
          key="cancel"
          onClick={onClose}
          disabled={isLoading}
        >
          Cancel
        </Button>,

        <Button
          key="reject"
          danger
          onClick={() => handleResponse("rejected")}
          loading={isLoading}
          disabled={!extension}
        >
          Reject
        </Button>,

        <Button
          key="approve"
          type="primary"
          onClick={() => handleResponse("approved")}
          loading={isLoading}
          disabled={!extension}
        >
          Approve Extension
        </Button>,
      ]}
      destroyOnHidden
    >
      {extension && (
        <>
          <Paragraph>
            The provider has requested additional time to complete
            this order. Review the details before responding.
          </Paragraph>

          <Descriptions
            bordered
            column={1}
            size="small"
          >
            <Descriptions.Item label="Current Deadline">
              <Text>
                {dayjs(extension.previousDeadline).format(
                  "DD MMM YYYY",
                )}
              </Text>
            </Descriptions.Item>

            <Descriptions.Item label="Requested Deadline">
              <Text strong type="success">
                {dayjs(extension.requestedDeadline).format(
                  "DD MMM YYYY",
                )}
              </Text>
            </Descriptions.Item>

            <Descriptions.Item label="Reason">
              {extension.reason}
            </Descriptions.Item>

            <Descriptions.Item label="Request Status">
              <Text type="warning">Pending</Text>
            </Descriptions.Item>
          </Descriptions>
        </>
      )}
    </Modal>
  );
};

export default DeadlineExtensionResponseDialog;
