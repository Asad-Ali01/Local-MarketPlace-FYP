
import { useMemo } from "react";

import type { ContactSortOption, ContactStatusFilter, IContact } from "@/types/contact.types";



interface UseFilteredContactsProps {
  contacts: IContact[];
  sortBy: ContactSortOption;
  statusFilter: ContactStatusFilter;
}

export const useFilteredContacts = ({
  contacts,
  sortBy,
  statusFilter,
}: UseFilteredContactsProps) => {
  const filteredContacts = useMemo(() => {
    let result = [...contacts];

    // Filter by status
    if (statusFilter !== "ALL") {
      result = result.filter(
        (contact) => contact.status === statusFilter
      );
    }

    // Sort contacts
    result.sort((a, b) => {
      switch (sortBy) {
        case "newest":
          return (
            new Date(b.createdAt).getTime() -
            new Date(a.createdAt).getTime()
          );

        case "oldest":
          return (
            new Date(a.createdAt).getTime() -
            new Date(b.createdAt).getTime()
          );

        case "name-asc":
          return a.name.localeCompare(b.name);

        case "name-desc":
          return b.name.localeCompare(a.name);

        default:
          return 0;
      }
    });

    return result;
  }, [contacts, statusFilter, sortBy]);

  return filteredContacts;
};
