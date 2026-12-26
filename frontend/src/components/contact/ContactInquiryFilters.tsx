
import { ArrowDownUp, Filter } from "lucide-react";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { ContactSortOption, ContactStatusFilter } from "@/types/contact.types";



interface ContactInquiryFiltersProps {
  sortBy: ContactSortOption;
  status: ContactStatusFilter;
  onSortChange: (value: ContactSortOption) => void;
  onStatusChange: (value: ContactStatusFilter) => void;
}

const ContactInquiryFilters = ({
  sortBy,
  status,
  onSortChange,
  onStatusChange,
}: ContactInquiryFiltersProps) => {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center justify-end">
      {/* Sorting */}
      <div className="flex items-center gap-2">
        <ArrowDownUp className="h-4 w-4 text-muted-foreground" />

        <Select
          value={sortBy}
          onValueChange={(value) =>
            onSortChange(value as ContactSortOption)
          }
        >
          <SelectTrigger className="w-full sm:w-[190px]">
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>

          <SelectContent>
            <SelectItem value="newest">
              Newest to Oldest
            </SelectItem>

            <SelectItem value="oldest">
              Oldest to Newest
            </SelectItem>

            <SelectItem value="name-asc">
              Name: A to Z
            </SelectItem>

            <SelectItem value="name-desc">
              Name: Z to A
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Status Filter */}
      <div className="flex items-center gap-2">
        <Filter className="h-4 w-4 text-muted-foreground" />

        <Select
          value={status}
          onValueChange={(value) =>
            onStatusChange(value as ContactStatusFilter)
          }
        >
          <SelectTrigger className="w-full sm:w-[180px]">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>

          <SelectContent>
            <SelectItem value="ALL">
              All Statuses
            </SelectItem>

            <SelectItem value="PENDING">
              Pending
            </SelectItem>

            <SelectItem value="IN_PROGRESS">
              In Progress
            </SelectItem>

            <SelectItem value="RESOLVED">
              Resolved
            </SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
};

export default ContactInquiryFilters;
