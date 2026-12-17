import {
  Archive,
  Download,
  ExternalLink,
  File,
  FileImage,
  FileText,
  FileVideo,
  History,
  MessageSquare,
} from 'lucide-react';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import type { IWorkSubmission } from '@/types/order.types';
import ClientOrderActions from './ClientOrderActions';

interface ISubmissionAttachment {
  url: string;
  public_id: string;
  type: 'image' | 'document' | 'video';
  name: string;
}

interface SubmissionHistoryProps {
  submissions: IWorkSubmission[];
  orderStatus: 'pending' | 'in_progress' | 'delivered' | 'completed' | 'cancelled' | 'revision';
  role: 'client' | 'provider';
  hasPendingDeadlineExtension: boolean;
  isSubmitting?: boolean;
  isRespondingToExtension?: boolean;
  // setSelectedSubmissionNumber:() => void;

  handleAcceptDeliveryDialog: (submissisonNumber: number) => void;
  setIsRevisionDialogOpen: () => void;
  onRespondToDeadlineExtension: () => void;
 
}

const formatDate = (date: string) => {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(date));
};

const statusConfig = {
  submitted: {
    label: 'Submitted',
    variant: 'outline' as const,
    className:
      'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-900 dark:bg-blue-950 dark:text-blue-300',
  },
  revision_requested: {
    label: 'Revision Requested',
    variant: 'outline' as const,
    className:
      'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-300',
  },
  approved: {
    label: 'Approved',
    variant: 'outline' as const,
    className:
      'border-green-200 bg-green-50 text-green-700 dark:border-green-900 dark:bg-green-950 dark:text-green-300',
  },
};

const getFileIcon = (type: ISubmissionAttachment['type']) => {
  switch (type) {
    case 'image':
      return FileImage;
    case 'document':
      return FileText;
    case 'video':
      return FileVideo;
    default:
      return File;
  }
};

const AttachmentList = ({ attachments }: { attachments: ISubmissionAttachment[] }) => {
  if (!attachments?.length) return null;

  return (
    <div className="space-y-2">
      <p className="text-sm font-medium">Attachments ({attachments.length})</p>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {attachments.map((attachment) => {
          const Icon = getFileIcon(attachment.type);

          return (
            <a
              key={attachment.public_id}
              href={attachment.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-w-0 items-center gap-3 rounded-lg border p-3 transition-colors hover:bg-muted/50"
            >
              <Icon className="h-5 w-5 shrink-0 text-muted-foreground" />

              <span className="min-w-0 flex-1 truncate text-sm font-medium">{attachment.name}</span>

              {/* <Download className="h-4 w-4 shrink-0 text-muted-foreground" /> */}
            </a>
          );
        })}
      </div>
    </div>
  );
};

const SubmissionHistory = ({
  submissions,
  handleAcceptDeliveryDialog,
  hasPendingDeadlineExtension,
  
  onRespondToDeadlineExtension,
  orderStatus,
  setIsRevisionDialogOpen,
  isRespondingToExtension,
  isSubmitting,
  role,
  // setSelectedSubmissionNumber
}: SubmissionHistoryProps) => {
  const sortedSubmissions = [...submissions]?.sort(
    (a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  )
  console.log("role: ",role)
  if (!submissions?.length) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <History className="h-5 w-5" />
            Submission History
          </CardTitle>
        </CardHeader>

        <CardContent>
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <FileText className="mb-3 h-10 w-10 text-muted-foreground" />

            <p className="font-medium">No submissions yet</p>

            <p className="mt-1 text-sm text-muted-foreground">
              Work submissions will appear here when the provider delivers their work.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-lg">
            <History className="h-5 w-5" />
            Submission History
          </CardTitle>

          <Badge variant="secondary">
            {submissions.length} {submissions.length === 1 ? 'Submission' : 'Submissions'}
          </Badge>
        </div>
      </CardHeader>

      <CardContent>
        <div className="space-y-6">
          {sortedSubmissions.map((submission, index) => {
            const status = statusConfig[submission.status];

            return (
              <div
                key={submission._id}
                className="relative space-y-4 border-1 p-5 rounded-2xl border-yellow-400"
              >
                {/* Submission header */}
                <div className="flex flex-wrap items-center gap-3">
                  <Avatar className="h-10 w-10">
                    <AvatarImage
                      src={submission.provider?.avatar?.url}
                      alt={submission.provider?.name}
                    />
                    <AvatarFallback>
                      {submission.provider?.name?.charAt(0).toUpperCase() || 'P'}
                    </AvatarFallback>
                  </Avatar>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-medium">{submission.provider?.name || 'Provider'}</p>

                      <Badge variant="outline">Submission #{submissions.length - index}</Badge>

                      {index === 0 && <Badge variant="default">Latest</Badge>}
                    </div>

                    <p className="text-xs text-muted-foreground">
                      {formatDate(submission.createdAt)}
                    </p>
                  </div>

                  <Badge variant={status.variant}>{status.label}</Badge>
                </div>

                {/* Submission message */}
                <div className="rounded-lg bg-muted/40 p-3">
                  <p className="whitespace-pre-wrap text-sm">{submission.message}</p>
                </div>

                {/* Original attachments */}
                <AttachmentList attachments={submission.attachments} />

                {/* External links */}
                {submission.links?.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-sm font-medium">Shared Links ({submission.links.length})</p>

                    <div className="space-y-2">
                      {submission.links.map((link, linkIndex) => (
                        <a
                          key={`${link.url}-${linkIndex}`}
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 text-sm text-primary hover:underline"
                        >
                          <ExternalLink className="h-4 w-4 shrink-0" />
                          <span className="truncate">{link.title}</span>
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                {/* Client revision feedback */}
                {submission.revisionFeedback && (
                  <div className="space-y-3 rounded-lg border border-orange-500/30 p-3">
                    <div className="flex items-center gap-2">
                      <MessageSquare className="h-4 w-4 text-orange-500" />

                      <p className="text-sm font-semibold">Revision Feedback</p>
                    </div>

                    <p className="whitespace-pre-wrap text-sm text-muted-foreground">
                      {submission.revisionFeedback}
                    </p>

                    <AttachmentList attachments={submission.revisionAttachments} />

                    {submission.reviewedAt && (
                      <p className="text-xs text-muted-foreground">
                        Reviewed on {formatDate(submission.reviewedAt)}
                      </p>
                    )}
                  </div>
                )}
                {role == 'client' && index == 0 && (
                  <ClientOrderActions
                    orderStatus={orderStatus}
                    hasPendingDeadlineExtension={hasPendingDeadlineExtension}
                    isSubmitting={isSubmitting}
                    isRespondingToExtension={isRespondingToExtension}
                    handleAcceptDeliveryDialog={handleAcceptDeliveryDialog}
                    setIsRevisionDialogOpen={setIsRevisionDialogOpen}
                    onRespondToDeadlineExtension={onRespondToDeadlineExtension}
                    submissionIndex={submissions.length - index}
                  />
                 )} 
              
                {index !== submissions.length - 1 && (
                  <div>
                    <Separator className="mt-16" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
};

export default SubmissionHistory;
