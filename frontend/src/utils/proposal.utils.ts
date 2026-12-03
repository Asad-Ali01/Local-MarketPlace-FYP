import type { ProposalStatus } from "@/types/proposal.types";

export const formatDate = (date: string) => {
  const value = new Date(date);

  if (Number.isNaN(value.getTime())) {
    return "Date unavailable";
  }

  return value.toLocaleDateString("en-PK", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

export const formatStatus = (status: string) =>
  status.charAt(0) + status.slice(1).toLowerCase();

export const getStatusColor = (status: ProposalStatus) => {
  const colors: Record<ProposalStatus, string> = {
    PENDING: "warning",
    ACCEPTED: "success",
    REJECTED: "error",
    WITHDRAWN: "default",
  };

  return colors[status];
};

export const getInitials = (name: string) =>
  name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

export const getCoverLetterPreview = (html: string) =>
  html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
