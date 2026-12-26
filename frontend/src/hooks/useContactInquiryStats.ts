
import type { IContact } from "@/types/contact.types";
import { useMemo } from "react";


export const useContactInquiryStats = (
  contacts: IContact[]
) => {
  return useMemo(
    () => ({
      total: contacts.length,

      pending: contacts.filter(
        (contact) => contact.status === "PENDING"
      ).length,

      inProgress: contacts.filter(
        (contact) => contact.status === "IN_PROGRESS"
      ).length,

      resolved: contacts.filter(
        (contact) => contact.status === "RESOLVED"
      ).length,
    }),
    [contacts]
  );
};
