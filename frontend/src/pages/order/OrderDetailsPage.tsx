import AcceptDeliveryDialog from '@/components/order/AcceptDeliveryDialog';
import ClientOrderActions from '@/components/order/ClientOrderActions';
import DeadlineExtensionDialog from '@/components/order/DeadlineExtensionDialog';
import DeadlineExtensionHistory from '@/components/order/DeadlineExtensionHistory';
import DeadlineExtensionResponseDialog from '@/components/order/DeadlineExtensionResponseDialog';
import LeaveReviewDialog from '@/components/order/LeaveReviewDialog';
import OrderInformation from '@/components/order/OrderInformation';
import OrderParticipant from '@/components/order/OrderParticipant';
import OrderReview from '@/components/order/OrderReview';
import ProviderOrderActions from '@/components/order/ProviderOrderActions';
import RequestRevisionDialog from '@/components/order/RequestRevisionDialog';
import SubmissionHistory from '@/components/order/SubmissionHistory';
import WorkSubmissionForm from '@/components/order/SubmitWorkDialog';
import {
  useAcceptDeliveryMutation,
  useCreateDeadlineExtensionMutation,
  useGetOrderByIdQuery,
  useRequestRevisionMutation,
  useRespondToDeadlineExtensionMutation,
} from '@/features/order/orderApi';
import type { IDeadlineExtension, IWorkSubmission } from '@/types/order.types';
import { Button } from 'antd';
import { CheckCircle2, XCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useParams } from 'react-router';

interface OrderDetailsPageProps {
  role: 'provider' | 'client';
}

const OrderDetailsPage = ({ role }: OrderDetailsPageProps) => {
  const { orderId } = useParams();
  const { data, refetch: refetchOrder } = useGetOrderByIdQuery(orderId!, { skip: !orderId });
  // const []
  const order = data?.data.order;
  const participant = data?.data.participant;
  const participantRole = data?.data.participantRole;
  const participantStats = data?.data.participantStats;
  const hasPendingDeadlineExtension =
    data?.data.deadlineExtensions.some(({ status }) => status === 'pending') || false;
  const [isSubmissionModalOpen, setIsSubmissionModalOpen] = useState(false);
  const [createDeadlineExtension, { isLoading }] = useCreateDeadlineExtensionMutation();
  const [isDeadlineExtensionModalOpen, setIsDeadlineExtensionModalOpen] = useState(false);
  const [isRevisionDialogOpen, setIsRevisionDialogOpen] = useState(false);
  const [isReviewDialogOpen, setIsReviewDialogOpen] = useState(false);
  const [isExtensionResponseDialogOpen, setIsExtensionResponseDialogOpen] = useState(false);
  const [acceptDelivery, { isLoading: isAcceptingDelivery }] = useAcceptDeliveryMutation();
  const [respondToDeadlineExtension, { isLoading: isRespondingToExtension }] =
    useRespondToDeadlineExtensionMutation();
  const [requestRevision, { isLoading: isRequestingRevision }] = useRequestRevisionMutation();
  const [isExtensionDialogOpen, setIsExtensionDialogOpen] = useState(false);

  const [selectedExtension, setSelectedExtension] = useState<IDeadlineExtension | null>(null);
  const [selectedSubmission, setSelectedSubmission] = useState<IWorkSubmission | null>(null);
  const [selectedSubmissionNumber, setSelectedSubmissionNumber] = useState<number | null>(null);

  const [isAcceptDialogOpen, setIsAcceptDialogOpen] = useState(false);

  const extensions = data?.data.deadlineExtensions;
  const handleReviewExtension = (extension: IDeadlineExtension) => {
    setSelectedExtension(extension);
    setIsExtensionDialogOpen(true);
  };

  const handleCloseExtensionDialog = () => {
    setIsExtensionDialogOpen(false);
    setSelectedExtension(null);
  };
  console.log('Isub: ', isSubmissionModalOpen);
  const handleAcceptDeliveryDialog = async (submissionNumber: number) => {
    // try {
    //   if (!orderId) return;
    //   await acceptDelivery(orderId).unwrap();
    //   toast.success('Delivery accepted successfully');
    // } catch (error) {
    //   toast.error('Failed to accept delivery');
    // }
    setIsAcceptDialogOpen(true);
    setSelectedSubmissionNumber(submissionNumber);
  };

  const handleRequestRevision = async (reason: string) => {
    try {
      if (!orderId) return;

      await requestRevision({
        orderId,
        data: { reason },
      }).unwrap();

      toast.success('Revision requested successfully');
      setIsRevisionDialogOpen(false);
    } catch (error) {
      toast.error('Failed to request revision');
    }
  };

  const handleRespondToExtension = async (extensionId: string, status: 'approved' | 'rejected') => {
    try {
      if (!orderId) return;

      await respondToDeadlineExtension({
        orderId,
        extensionId,
        data: { status },
      }).unwrap();

      toast.success(`Deadline extension ${status} successfully`);
    } catch (error) {
      toast.error('Failed to respond to deadline extension');
    }
  };

  const handleConfirmAcceptDelivery = async () => {
    try {
      if (!orderId || !selectedSubmissionNumber) return;

      await acceptDelivery(orderId).unwrap();

      toast.success('Delivery accepted successfully');

      setIsAcceptDialogOpen(false);
      setSelectedSubmission(null);

      refetchOrder();
    } catch (error) {
      toast.error('Failed to accept delivery');
    }
  };
  return (
    <div className="space-y-2">
      {order && <OrderInformation order={order} />}
      {participant && participantRole && participantStats && (
        <OrderParticipant
          participant={participant}
          participantRole={participantRole}
          participantStats={participantStats}
        />
      )}
      {data?.data.submissions && order && (
        <SubmissionHistory
          // setIsRevisionDialogOpen={}
          submissions={data?.data.submissions}
          // setSelectedSubmissionNumber={setSelectedSubmissionNumber}
          orderStatus={order.status}
          hasPendingDeadlineExtension={hasPendingDeadlineExtension}
          isSubmitting={isAcceptingDelivery || isRequestingRevision}
          isRespondingToExtension={isRespondingToExtension}
          handleAcceptDeliveryDialog={handleAcceptDeliveryDialog}

          setIsRevisionDialogOpen={() => setIsRevisionDialogOpen(true)}
          role={role}
          onRespondToDeadlineExtension={() => {
            const pendingExtension = data.data.deadlineExtensions.find(
              (extension) => extension.status === 'pending',
            );

            if (pendingExtension) {
              handleReviewExtension(pendingExtension);
            }
          }}
        />
      )}
      {extensions && <DeadlineExtensionHistory extensions={extensions} />}

      {role === 'provider' && order && data?.data && (
        <>
          <ProviderOrderActions
            orderStatus={order?.status}
            hasPendingDeadlineExtension={hasPendingDeadlineExtension}
            onSubmitWork={() => setIsSubmissionModalOpen(true)}
            isRequestingExtension={isLoading}
            onRequestDeadlineExtension={() => setIsDeadlineExtensionModalOpen(true)}
          />

          <DeadlineExtensionDialog
            open={isDeadlineExtensionModalOpen}
            onClose={() => setIsDeadlineExtensionModalOpen(false)}
            orderId={order._id}
            currentDeadline={order?.deadline!}
            createDeadlineExtension={createDeadlineExtension}
            isLoading={isLoading}
          />
        </>
      )}
      {role === 'client' && data?.data && order && (
        <>
          {/* <ClientOrderActions
            orderStatus={order.status}
            hasPendingDeadlineExtension={hasPendingDeadlineExtension}
            isSubmitting={isAcceptingDelivery || isRequestingRevision}
            isRespondingToExtension={isRespondingToExtension}
            handleAcceptDeliveryDialog={handleAcceptDeliveryDialog}
            setIsRevisionDialogOpen={() => setIsRevisionDialogOpen(true)}
            onRespondToDeadlineExtension={() => {
              const pendingExtension = data.data.deadlineExtensions.find(
                (extension) => extension.status === 'pending',
              );

              if (pendingExtension) {
                handleReviewExtension(pendingExtension);
              }
            }}
          /> */}

          <DeadlineExtensionResponseDialog
            open={isExtensionDialogOpen}
            onClose={handleCloseExtensionDialog}
            orderId={order._id}
            extension={selectedExtension}
          />
        </>
      )}
      {order && (
        <WorkSubmissionForm
          orderId={order?._id}
          open={isSubmissionModalOpen}
          onClose={() => setIsSubmissionModalOpen(false)}
          onSuccess={refetchOrder}
        />
      )}
      {order?.status === 'completed' && (
        <div className="flex items-center gap-2 text-sm text-green-600">
          <CheckCircle2 className="h-4 w-4" />
          This order has been completed.
        </div>
      )}

      {order?.status === 'cancelled' && (
        <div className="flex items-center gap-2 text-sm text-destructive">
          <XCircle className="h-4 w-4" />
          This order has been cancelled.
        </div>
      )}

      {order?.status === 'pending' && (
        <p className="text-sm text-muted-foreground">This order is waiting to start.</p>
      )}
      {data?.data && selectedSubmissionNumber && (
        <AcceptDeliveryDialog
          open={isAcceptDialogOpen}
          onClose={() => {
            setIsAcceptDialogOpen(false);
            setSelectedSubmission(null);
          }}
          onConfirm={handleConfirmAcceptDelivery}
          isLoading={isAcceptingDelivery}
          submissionNumber={selectedSubmissionNumber}
        />
      )}
      {data?.data && (
        <RequestRevisionDialog
          open={isRevisionDialogOpen}
          onClose={() => setIsRevisionDialogOpen(false)}
          onSubmit={handleRequestRevision}
        />
      )}
      {
        order && <OrderReview/>
      }
      {/* {order?.status === 'completed' && role == "client" && (
        <Button type="primary" onClick={() => setIsReviewDialogOpen(true)}>
          Leave a Review
        </Button>
      )}
      {order && (
        <LeaveReviewDialog
          open={isReviewDialogOpen}
          orderId={order._id}
          onClose={() => setIsReviewDialogOpen(false)}
          onSuccess={refetchOrder}
        />
      )} */}
    </div>
  );
};

export default OrderDetailsPage;
