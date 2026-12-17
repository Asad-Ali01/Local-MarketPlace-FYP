
import { Alert, Card, Tag, Button, Divider } from "antd";
import {
  ArrowLeft,
  CalendarDays,
  Clock,
  Wallet,
  BriefcaseBusiness,
  FileText,
} from "lucide-react";

import { useNavigate } from "react-router";
import type { IGetSingleProposal } from "@/types/proposal.types";
import JobDetails from "@/components/job/JobDetails";
import RichTextDisplay from "@/components/shared/RickTextDisplay";

const statusConfig: Record<string, { label: string; color: string }> = {
  PENDING: { label: "Pending", color: "gold" },
  ACCEPTED: { label: "Accepted", color: "success" },
  REJECTED: { label: "Rejected", color: "error" },
  WITHDRAWN: { label: "Withdrawn", color: "default" },
};

interface IGetSingleProposalProps {
  proposal: IGetSingleProposal;
  role: "client" | "provider";
}

const ProviderProposalDetails = ({
  proposal,
  role,
}: IGetSingleProposalProps) => {
  const navigate = useNavigate();

  const job = proposal.job;
  const isProvider = role === "provider";

  const status = statusConfig[proposal.status] ?? {
    label: proposal.status,
    color: "default",
  };

  const formattedDate = new Date(proposal.createdAt).toLocaleDateString(
    "en-PK",
    {
      day: "numeric",
      month: "long",
      year: "numeric",
    }
  );

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-4 sm:p-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Button
          type="text"
          icon={<ArrowLeft size={18} />}
          onClick={() => navigate(-1)}
        />

        <div>
          <h1 className="text-2xl font-bold">Proposal Details</h1>

          <p className="text-sm text-muted-foreground">
            {isProvider
              ? "Review your submitted proposal and job information."
              : "Review the proposal submitted by the provider for your job."}
          </p>
        </div>
      </div>

      {/* Proposal Overview */}
      <Card className="!rounded-xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <FileText size={20} className="text-primary" />

            <h2 className="text-lg font-semibold">
              {isProvider ? "Your Proposal" : "Provider's Proposal"}
            </h2>
          </div>

          <Tag color={status.color}>{status.label}</Tag>
        </div>

        <Divider />

        <div>
          <h2 className="text-xl font-semibold">
            {job?.title ?? "Job no longer available"}
          </h2>

          <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
            <CalendarDays size={16} />
            Submitted on {formattedDate}
          </p>
        </div>

        <Divider />

        {/* Cover Letter */}
        <div>
          <h3 className="mb-3 font-medium">
            {isProvider ? "Your Cover Letter" : "Provider's Cover Letter"}
          </h3>

          <RichTextDisplay content={proposal.coverLetter} />
        </div>

        <Divider />

        {/* Proposal Information */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          {/* Proposed Budget */}
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-primary/10 p-3">
              <Wallet size={21} className="text-primary" />
            </div>

            <div>
              <p className="text-sm text-muted-foreground">
                Proposed Budget
              </p>

              <p className="text-lg font-semibold">
                PKR {proposal.proposedBudget.toLocaleString()}
              </p>
            </div>
          </div>

          {/* Estimated Duration */}
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-primary/10 p-3">
              <Clock size={21} className="text-primary" />
            </div>

            <div>
              <p className="text-sm text-muted-foreground">
                Estimated Duration
              </p>

              {proposal.estimatedDuration?.unit &&
              proposal.estimatedDuration?.value ? (
                <p className="text-lg font-semibold capitalize">
                  {proposal.estimatedDuration.value}{" "}
                  {proposal.estimatedDuration.unit}
                </p>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Not available
                </p>
              )}
            </div>
          </div>

          {/* Budget Type */}
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-primary/10 p-3">
              <BriefcaseBusiness size={21} className="text-primary" />
            </div>

            <div>
              <p className="text-sm text-muted-foreground">Budget Type</p>

              <p className="text-lg font-semibold capitalize">
                {proposal.budgetType}
              </p>
            </div>
          </div>
        </div>
      </Card>

      {/* Job Details */}
      <Divider />

      {job ? (
        <JobDetails job={job} />
      ) : (
        <Alert
          type="warning"
          showIcon
          title="Job no longer available"
          description="The original job information is no longer accessible."
        />
      )}
    </div>
  );
};

export default ProviderProposalDetails;
