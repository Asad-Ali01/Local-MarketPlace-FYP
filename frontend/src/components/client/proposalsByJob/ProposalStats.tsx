import type { ProposalStatsData } from "@/types/proposal.types";
import { Card } from "antd";
import { Check, Clock3, FileText, X } from "lucide-react";



interface ProposalStatsProps {
  stats: ProposalStatsData;
}

const ClientProposalStats = ({ stats }: ProposalStatsProps) => {
  const statCards = [
    {
      label: "Total Proposals",
      value: stats.total,
      icon: FileText,
      color: "bg-blue-50 text-blue-600",
    },
    {
      label: "Pending",
      value: stats.pending,
      icon: Clock3,
      color: "bg-amber-50 text-amber-600",
    },
    {
      label: "Accepted",
      value: stats.accepted,
      icon: Check,
      color: "bg-green-50 text-green-600",
    },
    {
      label: "Rejected",
      value: stats.rejected,
      icon: X,
      color: "bg-red-50 text-red-600",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
      {statCards.map((stat) => {
        const Icon = stat.icon;

        return (
          <Card
            key={stat.label}
            className="rounded-xl border border-gray-200"
            styles={{ body: { padding: 18 } }}
          >
            <div className="flex items-center justify-between">
              <p className="text-xs text-gray-500 sm:text-sm">
                {stat.label}
              </p>

              <div className={`rounded-lg p-2 ${stat.color}`}>
                <Icon size={19} />
              </div>
            </div>

            <h2 className="mt-3 text-2xl font-bold text-gray-900">
              {stat.value}
            </h2>
          </Card>
        );
      })}
    </div>
  );
};

export default ClientProposalStats;