import { CheckCircle2, Clock, FileText, RotateCcw, XCircle } from 'lucide-react';

import { Button } from '@/components/ui/button';

interface ClientOrderActionsProps {
  orderStatus: 'pending' | 'in_progress' | 'delivered' | 'completed' | 'cancelled' | 'revision';

  hasPendingDeadlineExtension: boolean;
  isSubmitting?: boolean;
  isRespondingToExtension?: boolean;
  submissionIndex: number;

  handleAcceptDeliveryDialog: (submissisonNumber: number) => void;
  setIsRevisionDialogOpen: () => void;
  onRespondToDeadlineExtension: () => void;
}

const ClientOrderActions = ({
  orderStatus,
  hasPendingDeadlineExtension,
  isSubmitting = false,
  submissionIndex,
  isRespondingToExtension = false,
  handleAcceptDeliveryDialog,
  setIsRevisionDialogOpen,
  onRespondToDeadlineExtension,
}: ClientOrderActionsProps) => {
  const canReviewDelivery = orderStatus === 'delivered';

  const canRespondToExtension =
    ['in_progress', 'revision'].includes(orderStatus) && hasPendingDeadlineExtension;

  return (
    <div className="space-y-4">
      {/* Delivery actions */}
      {canReviewDelivery && (
        <div className="flex flex-wrap gap-3">
          <Button
            onClick={() => handleAcceptDeliveryDialog(submissionIndex)}
            disabled={isSubmitting}
            className="gap-2"
          >
            <CheckCircle2 className="h-4 w-4" />
            Accept Delivery
          </Button>

          <Button
            variant="outline"
            onClick={setIsRevisionDialogOpen}
            disabled={isSubmitting}
            className="gap-2"
          >
            <RotateCcw className="h-4 w-4" />
            Request Revision
          </Button>
        </div>
      )}

      {/* Deadline extension response */}
      {canRespondToExtension && (
        <div className="space-y-3 rounded-lg border p-4">
          <div className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-amber-500" />

            <h3 className="font-medium">Pending Deadline Extension</h3>
          </div>

          <p className="text-sm text-muted-foreground">
            The provider has requested additional time. Review the request before responding.
          </p>

          <Button
            variant="outline"
            onClick={onRespondToDeadlineExtension}
            disabled={isRespondingToExtension || isSubmitting}
            className="gap-2"
          >
            <FileText className="h-4 w-4" />
            Review Request
          </Button>
        </div>
      )}

      {/* Order status messages */}
      {orderStatus === 'in_progress' && (
        <p className="text-sm text-muted-foreground">
          The provider is currently working on your order.
        </p>
      )}

      {orderStatus === 'revision' && (
        <p className="text-sm text-muted-foreground">
          The provider is working on your requested revisions.
        </p>
      )}

     
    </div>
  );
};

export default ClientOrderActions;
