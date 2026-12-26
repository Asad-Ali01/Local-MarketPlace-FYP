
import {
  MessageSquare,
  Clock,
  Mail,
  CheckCircle2,
} from "lucide-react";

import {
  Card,
  CardContent,
} from "@/components/ui/card";
import type { useContactInquiryStats } from "@/hooks/useContactInquiryStats";


// Use the hook's return type without duplicating its interface.
type ContactStats = ReturnType<typeof useContactInquiryStats>;

interface ContactInquiryStatsProps {
  stats: ContactStats;
}

const ContactInquiryStats = ({
  stats,
}: ContactInquiryStatsProps) => {
  const cards = [
    {
      title: "Loaded Inquiries",
      value: stats.total,
      description: "Currently fetched",
      icon: MessageSquare,
    },
    {
      title: "Pending",
      value: stats.pending,
      description: "Awaiting response",
      icon: Clock,
    },
    {
      title: "In Progress",
      value: stats.inProgress,
      description: "Being handled",
      icon: Mail,
    },
    {
      title: "Resolved",
      value: stats.resolved,
      description: "Successfully resolved",
      icon: CheckCircle2,
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;

        return (
          <Card key={card.title}>
            <CardContent className="flex items-center justify-between p-5">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">
                  {card.title}
                </p>

                <p className="text-2xl font-bold">
                  {card.value}
                </p>

                <p className="text-xs text-muted-foreground">
                  {card.description}
                </p>
              </div>

              <div className="rounded-lg bg-primary/10 p-3">
                <Icon className="h-5 w-5 text-primary" />
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};

export default ContactInquiryStats;
