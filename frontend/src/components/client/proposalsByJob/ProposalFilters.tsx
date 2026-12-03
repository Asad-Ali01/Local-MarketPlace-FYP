import type { ProposalSortOption, ProposalStatsData, ProposalStatusFilter } from "@/types/proposal.types";
import { Input, Select } from "antd";
import { Search } from "lucide-react";


interface ProposalFiltersProps {
  search: string;
  status: ProposalStatusFilter;
  sortBy: ProposalSortOption;
  stats: ProposalStatsData;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: ProposalStatusFilter) => void;
  onSortChange: (value: ProposalSortOption) => void;
}

const ClientProposalFilters = ({
  search,
  status,
  sortBy,
  stats,
  onSearchChange,
  onStatusChange,
  onSortChange,
}: ProposalFiltersProps) => {
  const filters = [
    { label: "All Proposals", value: "ALL", count: stats.total },
    { label: "Pending", value: "PENDING", count: stats.pending },
    { label: "Accepted", value: "ACCEPTED", count: stats.accepted },
    { label: "Rejected", value: "REJECTED", count: stats.rejected },
  ] as const;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-bold text-gray-900">
            Received Proposals
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Compare providers and review their offers.
          </p>
        </div>

        <Select
          value={sortBy}
          onChange={onSortChange}
          className="w-full sm:w-48"
          options={[
            { label: "Newest First", value: "NEWEST" },
            { label: "Oldest First", value: "OLDEST" },
            { label: "Lowest Budget", value: "LOWEST_BUDGET" },
            { label: "Highest Budget", value: "HIGHEST_BUDGET" },
          ]}
        />
      </div>

      <Input
        size="large"
        prefix={<Search size={17} className="text-gray-400" />}
        placeholder="Search by provider name..."
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        className="rounded-xl"
        allowClear
      />

      <div className="flex gap-2 overflow-x-auto pb-2">
        {filters.map((filter) => (
          <button
            key={filter.value}
            type="button"
            onClick={() => onStatusChange(filter.value)}
            className={`flex shrink-0 items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition ${
              status === filter.value
                ? "bg-primary text-white"
                : "border border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
            }`}
          >
            {filter.label}

            <span
              className={`rounded-full px-2 py-0.5 text-xs ${
                status === filter.value
                  ? "bg-white/20 text-white"
                  : "bg-gray-100 text-gray-600"
              }`}
            >
              {filter.count}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default ClientProposalFilters;