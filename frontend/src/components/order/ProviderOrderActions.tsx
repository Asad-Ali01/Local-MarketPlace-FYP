import { CalendarClock, CheckCircle2, Clock, FileUp, RefreshCw } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface ProviderOrderActionsProps {
  orderStatus: 'pending' | 'in_progress' | 'delivered' | 'completed' | 'cancelled' | 'revision';

  hasPendingDeadlineExtension: boolean;

  isSubmitting?: boolean;
  isRequestingExtension?: boolean;

  onSubmitWork: () => void;
  onRequestDeadlineExtension: () => void;
}

const ProviderOrderActions = ({
  orderStatus,
  hasPendingDeadlineExtension,
  isSubmitting = false,
  isRequestingExtension = false,
  onSubmitWork,
  onRequestDeadlineExtension,
}: ProviderOrderActionsProps) => {
  const canSubmitWork = orderStatus === 'in_progress' || orderStatus === 'revision';

  const canRequestExtension = orderStatus === 'in_progress' || orderStatus === 'revision';

  return (
    <Card>
      <CardHeader>
        <CardTitle>Provider Actions</CardTitle>
        <CardDescription>
          Manage your work and communicate progress with the client.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Submit Work */}
        {canSubmitWork && (
          <div className="flex flex-col gap-3 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="rounded-md bg-primary/10 p-2">
                {orderStatus === 'revision' ? (
                  <RefreshCw className="h-5 w-5 text-primary" />
                ) : (
                  <FileUp className="h-5 w-5 text-primary" />
                )}
              </div>

              <div>
                <h3 className="font-medium">
                  {orderStatus === 'revision' ? 'Submit Revised Work' : 'Submit Your Work'}
                </h3>

                <p className="text-sm text-muted-foreground">
                  {orderStatus === 'revision'
                    ? "Upload the updated work after addressing the client's feedback."
                    : 'Submit your completed work for the client to review.'}
                </p>
              </div>
            </div>

            <Button onClick={onSubmitWork} disabled={isSubmitting} className="shrink-0">
              <FileUp className="mr-2 h-4 w-4" />
              {isSubmitting ? 'Submitting...' : 'Submit Work'}
            </Button>
          </div>
        )}

        {/* Request Deadline Extension */}
        {canRequestExtension && (
          <div className="flex flex-col gap-3 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="rounded-md bg-amber-500/10 p-2">
                <CalendarClock className="h-5 w-5 text-amber-600" />
              </div>

              <div>
                <h3 className="font-medium">Request Deadline Extension</h3>

                <p className="text-sm text-muted-foreground">
                  Need more time? Send a deadline extension request to the client.
                </p>
              </div>
            </div>

            {hasPendingDeadlineExtension ? (
              <Button variant="outline" disabled className="shrink-0">
                <Clock className="mr-2 h-4 w-4" />
                Request Pending
              </Button>
            ) : (
              <Button
                variant="outline"
                onClick={onRequestDeadlineExtension}
                disabled={isRequestingExtension}
                className="shrink-0"
              >
                <CalendarClock className="mr-2 h-4 w-4" />
                {isRequestingExtension ? 'Sending...' : 'Request Extension'}
              </Button>
            )}
          </div>
        )}

        {/* Delivered */}
        {orderStatus === 'delivered' && (
          <div className="flex items-start gap-3 rounded-lg border border-blue-200 bg-blue-50 p-4 dark:border-blue-900 dark:bg-blue-950/30">
            <Clock className="mt-0.5 h-5 w-5 text-blue-600" />

            <div>
              <h3 className="font-medium text-blue-800 dark:text-blue-300">
                Waiting for Client Review
              </h3>

              <p className="text-sm text-blue-700 dark:text-blue-400">
                Your work has been submitted. The client needs to review it before the order can be
                completed.
              </p>
            </div>
          </div>
        )}

        {/* Completed */}
        {orderStatus === 'completed' && (
          <div className="flex items-start gap-3 rounded-lg border border-green-200 bg-green-50 p-4 dark:border-green-900 dark:bg-green-950/30">
            <CheckCircle2 className="mt-0.5 h-5 w-5 text-green-600" />

            <div>
              <h3 className="font-medium text-green-800 dark:text-green-300">Order Completed</h3>

              <p className="text-sm text-green-700 dark:text-green-400">
                This order has been completed successfully. No further actions are required.
              </p>
            </div>
          </div>
        )}

        {/* Cancelled */}
        {orderStatus === 'cancelled' && (
          <p className="rounded-lg border p-4 text-sm text-muted-foreground">
            This order has been cancelled. No further actions are available.
          </p>
        )}

        {/* Pending */}
        {orderStatus === 'pending' && (
          <p className="rounded-lg border p-4 text-sm text-muted-foreground">
            This order is pending. Actions will become available when work starts.
          </p>
        )}
      </CardContent>
    </Card>
  );
};

export default ProviderOrderActions;
