
// import ProviderGigCard from "@/components/proposal/getMyProposals/providerProfile/ProviderGigCard";
// import ProviderProfileHeader from "@/components/proposal/getMyProposals/providerProfile/ProviderProfileHeader";
// import { useGetProviderProfileQuery } from "@/features/proposal/proposalApi";
import ProviderInfo from "@/components/client/proposalsByJob/ProviderInfo";
import ProviderGigCard from "@/components/providerProfile/ProviderGigCard";
import { useGetProviderProfileQuery } from "@/features/user/profileApi";
import { Alert, Col, Empty, Row, Spin, Typography } from "antd";
import { useParams } from "react-router";


const { Title, Text } = Typography;

const ProviderProfilePage = () => {
  const { providerId } = useParams<{ providerId: string }>();

  const {
    data,
    isLoading,
    isError,
  } = useGetProviderProfileQuery(providerId!, {
    skip: !providerId,
  });
  const provider = data?.data;

  if (!providerId) {
    return (
      <div className="p-6">
        <Alert
          type="error"
          message="Invalid provider profile URL"
        />
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Spin size="large" tip="Loading provider profile..." />
      </div>
    );
  }

  if (isError || !provider) {
    return (
      <div className="mx-auto max-w-5xl p-6">
        <Alert
          type="error"
          showIcon
          message="Unable to load provider profile"
          description="The provider may not exist or something went wrong."
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-6xl space-y-8">

        {/* Provider information */}
        <ProviderInfo provider={provider} />

        {/* Published gigs */}
        <section>
          <div className="mb-5">
            <Title level={3} className="!mb-1">
              Published Services
            </Title>

            <Text type="secondary">
              Explore the services offered by {provider.name}.
            </Text>
          </div>

          {provider.gigs.length === 0 ? (
            <div className="rounded-xl bg-white py-12">
              <Empty
                description="This provider has not published any services yet."
              />
            </div>
          ) : (
            <Row gutter={[20, 20]}>
              {provider.gigs.map((gig) => (
                <Col
                  key={gig._id}
                  xs={24}
                  sm={12}
                  lg={8}
                >
                  <ProviderGigCard gig={gig} />
                </Col>
              ))}
            </Row>
          )}
        </section>
      </div>
    </div>
  );
};

export default ProviderProfilePage;
