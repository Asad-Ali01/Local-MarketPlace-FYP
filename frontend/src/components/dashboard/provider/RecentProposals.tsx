import type { IProviderDashboardProposal } from "@/types/dashboard.types";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Empty, Tag } from "antd";
import { Clock, Wallet } from "lucide-react";
import { formatPKR } from "./RecentOrders";
import { formatDate } from "@/utils/proposal.utils";
import { useNavigate } from "react-router";

function RecentProposals({
  proposals,
}: {
  proposals: IProviderDashboardProposal[];
}) {
    
const proposalStatusColors: Record<
  IProviderDashboardProposal["status"],
  string
> = {
  PENDING: "processing",
  ACCEPTED: "success",
  REJECTED: "error",
  WITHDRAWN: "default",
};
  const navigate = useNavigate();

  return (
    <Card className="border border-gray-200 shadow-sm">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg">
          Recent Proposals
        </CardTitle>

        <Button
          variant="outline"
          size="sm"
          onClick={() => navigate("/provider/proposals")}
        >
          View All
        </Button>
      </CardHeader>

      <CardContent>
        {proposals.length === 0 ? (
          <Empty description="No proposals submitted yet" />
        ) : (
          <div className="space-y-4">
            {proposals.map((proposal) => (
              <div
                key={proposal._id}
                className="flex flex-col gap-3 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <h4 className="font-semibold text-gray-800">
                    {proposal.job?.title ?? "Job no longer available"}
                  </h4>

                  <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-gray-500">
                    <span className="flex items-center gap-1">
                      <Wallet size={14} />
                      {formatPKR(proposal.proposedBudget)}
                    </span>

                    <span className="capitalize">
                      {proposal.budgetType}
                    </span>

                    <span className="flex items-center gap-1">
                      <Clock size={14} />
                      {proposal.estimatedDuration.value}{" "}
                      {proposal.estimatedDuration.unit}
                    </span>
                  </div>

                  <p className="mt-2 text-xs text-gray-400">
                    Submitted {formatDate(proposal.createdAt)}
                  </p>
                </div>

                <div>
                  <Tag color={proposalStatusColors[proposal.status]}>
                    {proposal.status}
                  </Tag>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default RecentProposals;