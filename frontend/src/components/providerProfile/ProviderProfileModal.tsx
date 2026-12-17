import { Modal, Avatar, Typography, Space, Tag, Row, Col, Spin, Empty, Alert, Divider } from 'antd';

import { UserRound, CalendarDays, BriefcaseBusiness } from 'lucide-react';

import ProviderGigCard from './ProviderGigCard';

import { useNavigate } from 'react-router';
import ProviderStats from './ProviderStats';
import Reviews from '@/components/order/Reviews';
import { useGetProviderProfileQuery } from '@/features/user/profileApi';

const { Title, Text } = Typography;

interface ProviderProfileModalProps {
  providerId: string;
  open: boolean;
  onClose: () => void;
}

const ProviderProfileModal = ({ providerId, open, onClose }: ProviderProfileModalProps) => {
  const { data, isLoading, isError } = useGetProviderProfileQuery(providerId, {
    skip: !open || !providerId,
  });
  const navigate = useNavigate();
  const provider = data?.data;

  return (
    <Modal
      title="Provider Profile"
      open={open}
      onCancel={onClose}
      footer={null}
      width={850}
      centered
      destroyOnHidden
    >
      {isLoading ? (
        <div className="flex justify-center py-16">
          <Spin size="large" />
        </div>
      ) : isError || !provider ? (
        <Alert
          type="error"
          showIcon
          title="Unable to load provider profile"
          description="Please try again later."
        />
      ) : (
        <div className="space-y-6">
          {/* Provider information */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <Avatar size={90} src={provider.avatar?.url} icon={<UserRound size={36} />} />

            <div className="flex-1">
              <Title level={4} className="!mb-2">
                {provider.name}
              </Title>

              <Space wrap size={16}>
                <Text type="secondary">
                  <CalendarDays size={15} className="mr-1 inline" />
                  Joined{' '}
                  {new Date(provider.createdAt).toLocaleDateString('en-US', {
                    month: 'long',
                    year: 'numeric',
                  })}
                </Text>

                <Text type="secondary">
                  <BriefcaseBusiness size={15} className="mr-1 inline" />
                  {provider.gigs.length} Published Gigs
                </Text>
              </Space>
            </div>
          </div>

          <Divider />
          {/* Provider statistics */}
          <div>
            <Title level={5} className="!mb-4">
              Provider Performance
            </Title>

            {data?.data.stats && <ProviderStats stats={data?.data.stats} />}
          </div>
          {/* Published gigs */}
          <div>
            <div className="mb-4">
              <Title level={5} className="!mb-1">
                Published Services
              </Title>

              <Text type="secondary">Services offered by this provider</Text>
            </div>

            {provider.gigs.length === 0 ? (
              <Empty description="No published services yet" />
            ) : (
              <Row gutter={[16, 16]}>
                {provider.gigs.map((gig) => (
                  <Col
                    xs={24}
                    sm={12}
                    key={gig._id}
                    onClick={() => navigate(`/gig/details/${gig._id}`)}
                  >
                    <ProviderGigCard gig={gig} />
                  </Col>
                ))}
              </Row>
            )}
          </div>
          <Reviews providerId={providerId}/>
        </div>
      )}

      <Divider />
    </Modal>
  );
};

export default ProviderProfileModal;
