import type { IContact } from "@/types/contact.types";

export const formatContactDate = (date: string) => {
  return new Intl.DateTimeFormat("en-PK", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(date));
};

export const getContactStatusStyle = (
  status: IContact["status"]
) => {
  const styles: Record<IContact["status"], string> = {
    PENDING:
      "bg-amber-100 text-amber-700 border-amber-200",
    IN_PROGRESS:
      "bg-blue-100 text-blue-700 border-blue-200",
    RESOLVED:
      "bg-green-100 text-green-700 border-green-200",
  };

  return styles[status];
};
