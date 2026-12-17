
import {
  CalendarClock,
  CheckCircle2,
  Clock,
  History,
  XCircle,
} from "lucide-react";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";

import dayjs from "dayjs";
import type { IDeadlineExtension } from "@/types/order.types";

interface DeadlineExtensionHistoryProps {
  extensions: IDeadlineExtension[];
}

const statusConfig = {
  pending: {
    label: "Pending",
    variant: "secondary" as const,
    icon: Clock,
  },
  approved: {
    label: "Approved",
    variant: "default" as const,
    icon: CheckCircle2,
  },
  rejected: {
    label: "Rejected",
    variant: "destructive" as const,
    icon: XCircle,
  },
};

const DeadlineExtensionHistory = ({
  extensions,
}: DeadlineExtensionHistoryProps) => {
  // Newest request first
  const sortedExtensions = [...extensions].sort(
    (a, b) =>
      new Date(b.createdAt).getTime() -
      new Date(a.createdAt).getTime(),
  );

  if (!extensions.length) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-10 text-center">
          <History className="mb-3 h-10 w-10 text-muted-foreground" />

          <h3 className="font-semibold">
            No Deadline Extension History
          </h3>

          <p className="mt-1 text-sm text-muted-foreground">
            Deadline extension requests will appear here.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <CalendarClock className="h-5 w-5 text-muted-foreground" />

          <CardTitle className="text-lg">
            Deadline Extension History
          </CardTitle>

          <Badge variant="outline">
            {extensions.length}
          </Badge>
        </div>
      </CardHeader>

      <CardContent>
        <div className="space-y-6">
          {sortedExtensions.map((extension, index) => {
            const status = statusConfig[extension.status];
            const StatusIcon = status.icon;

            return (
              <div
                key={extension._id}
                className="relative space-y-4"
              >
                {/* Request Header */}
                <div className="flex flex-wrap items-center gap-3">
                  <Avatar className="h-10 w-10">
                    <AvatarImage
                      src={extension.requestedBy?.avatar?.url}
                      alt={extension.requestedBy?.name}
                    />

                    <AvatarFallback>
                      {extension.requestedBy?.name
                        ?.charAt(0)
                        .toUpperCase() || "P"}
                    </AvatarFallback>
                  </Avatar>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-medium">
                        {extension.requestedBy?.name || "Provider"}
                      </p>

                      <Badge variant="outline">
                        Request #{extensions.length - index}
                      </Badge>

                      {index === 0 && (
                        <Badge variant="secondary">
                          Latest
                        </Badge>
                      )}
                    </div>

                    <p className="text-xs text-muted-foreground">
                      Requested on{" "}
                      {dayjs(extension.createdAt).format(
                        "DD MMM YYYY, hh:mm A"
                      )}
                    </p>
                  </div>

                  <Badge
                    variant={status.variant}
                    className="gap-1"
                  >
                    <StatusIcon className="h-3 w-3" />
                    {status.label}
                  </Badge>
                </div>

                {/* Deadline Information */}
                <div className="grid gap-3 rounded-lg bg-muted/40 p-3 sm:grid-cols-2">
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">
                      Previous Deadline
                    </p>

                    <p className="text-sm font-medium">
                      {dayjs(extension.previousDeadline).format(
                        "DD MMM YYYY"
                      )}
                    </p>
                  </div>

                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">
                      Requested Deadline
                    </p>

                    <p className="text-sm font-semibold text-primary">
                      {dayjs(extension.requestedDeadline).format(
                        "DD MMM YYYY"
                      )}
                    </p>
                  </div>
                </div>

                {/* Reason */}
                <div className="space-y-1">
                  <p className="text-sm font-medium">
                    Reason for Extension
                  </p>

                  <p className="whitespace-pre-wrap text-sm text-muted-foreground">
                    {extension.reason}
                  </p>
                </div>

                {/* Response Information */}
                {extension.status !== "pending" && (
                  <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <StatusIcon className="h-4 w-4" />

                    <span>
                      {extension.status === "approved"
                        ? "Extension approved"
                        : "Extension rejected"}
                    </span>

                    {extension.respondedAt && (
                      <span>
                        on{" "}
                        {dayjs(extension.respondedAt).format(
                          "DD MMM YYYY, hh:mm A"
                        )}
                      </span>
                    )}
                  </div>
                )}

                {index !== sortedExtensions.length - 1 && (
                  <Separator className="mt-6" />
                )}
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
};

export default DeadlineExtensionHistory;
