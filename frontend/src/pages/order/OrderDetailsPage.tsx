interface OrderDetailsPageProps {
  role: "provider" | "client";
}

const OrderDetailsPage = ({ role }: OrderDetailsPageProps) => {
  return (
    <>
      <OrderInformation />
      <OrderParticipant />
      <SubmissionHistory />
      <DeadlineExtensionHistory />

      {role === "provider" ? (
        <ProviderOrderActions />
      ) : (
        <ClientOrderActions />
      )}
    </>
  );
};