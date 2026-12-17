
import { useGetClientProfileQuery } from "@/features/user/profileApi";
import {
  Modal,
  Avatar,
  Typography,
  Space,
  Spin,
  Alert,
  Divider,
} from "antd";

import {
  UserRound,
  CalendarDays,
  ShoppingBag,
} from "lucide-react";
import ClientStats from "./ClientStats";


const { Title, Text } = Typography;

interface ClientProfileModalProps {
  clientId: string;
  open: boolean;
  onClose: () => void;
}

const ClientProfileModal = ({
  clientId,
  open,
  onClose,
}: ClientProfileModalProps) => {
  const { data, isLoading, isError } = useGetClientProfileQuery(clientId, {
    skip: !open || !clientId,
  });

  const client = data?.data?.client;
  const stats = data?.data?.stats;

  return (
    <Modal
      title="Client Profile"
      open={open}
      onCancel={onClose}
      footer={null}
      width={650}
      centered
      destroyOnHidden
    >
      {isLoading ? (
        <div className="flex justify-center py-16">
          <Spin size="large" />
        </div>
      ) : isError || !client ? (
        <Alert
          type="error"
          showIcon
          title="Unable to load client profile"
          description="Please try again later."
        />
      ) : (
        <div className="space-y-6">
          {/* Client Information */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <Avatar
              size={90}
              src={client.avatar?.url}
              icon={<UserRound size={36} />}
            />

            <div className="flex-1">
              <Title level={4} className="!mb-2">
                {client.name}
              </Title>

              <Space wrap size={16}>
                <Text type="secondary">
                  <CalendarDays size={15} className="mr-1 inline" />
                  Joined{" "}
                  {new Date(client.createdAt).toLocaleDateString("en-US", {
                    month: "long",
                    year: "numeric",
                  })}
                </Text>

                <Text type="secondary">
                  <ShoppingBag size={15} className="mr-1 inline" />
                  {stats?.totalOrders ?? 0} Total Orders
                </Text>
              </Space>
            </div>
          </div>

          <Divider />

          {/* Client Statistics */}
          <div>
            <Title level={5} className="!mb-4">
              Client Activity
            </Title>

            {stats && <ClientStats stats={stats} />}
          </div>
        </div>
      )}
    </Modal>
  );
};

export default ClientProfileModal;
