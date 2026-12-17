
import { useState } from "react";

import {
  CalendarDays,
  CheckCircle2,
  Star,
  UserRound,
  Wallet,
} from "lucide-react";

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";

import { Button } from "@/components/ui/button";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import type { OrderParticipantProps } from "@/types/participant.types";

import ProviderProfileModal from "../providerProfile/ProviderProfileModal";
import ClientProfileModal from "../clientProfile/ClientProfileModal";

const formatDate = (date: string) => {
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
  }).format(new Date(date));
};

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: "PKR",
    maximumFractionDigits: 0,
  }).format(amount);
};

const OrderParticipant = ({
  participant,
  participantRole,
  participantStats,
}: OrderParticipantProps) => {
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

  const isProvider = participantRole === "provider";
  const isClient = participantRole === "client";

  const stats = [
    {
      label: "Completed Orders",
      value: participantStats.totalOrdersCompleted,
      icon: CheckCircle2,
    },
    {
      label: isProvider ? "Total Revenue" : "Total Spent",
      value: formatCurrency(
        isProvider
          ? participantStats.revenue ?? 0
          : participantStats.moneySpent ?? 0,
      ),
      icon: Wallet,
    },
  ];

  // Handle profile button click
  const handleViewProfile = () => {
    setIsProfileModalOpen(true);
  };

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">
            {isProvider ? "Provider Information" : "Client Information"}
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-5">
          {/* Participant profile */}
          <div className="flex items-center gap-4">
            <Avatar className="h-14 w-14">
              <AvatarImage
                src={participant.avatar?.url}
                alt={participant.name}
              />

              <AvatarFallback>
                {participant.name.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>

            <div className="min-w-0 flex-1">
              <h3 className="truncate font-semibold">
                {participant.name}
              </h3>

              <p className="text-sm text-muted-foreground">
                {isProvider ? "Service Provider" : "Client"}
              </p>
            </div>
          </div>

          {/* Membership date */}
          <div className="flex items-center gap-3">
            <CalendarDays className="h-5 w-5 text-muted-foreground" />

            <div>
              <p className="text-xs text-muted-foreground">Member Since</p>

              <p className="text-sm font-medium">
                {formatDate(participant.createdAt)}
              </p>
            </div>
          </div>

          {/* Participant statistics */}
          <div className="grid grid-cols-2 gap-3">
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  key={stat.label}
                  className="space-y-2 rounded-lg border p-3"
                >
                  <Icon className="h-5 w-5 text-muted-foreground" />

                  <p className="text-xs text-muted-foreground">
                    {stat.label}
                  </p>

                  <p className="break-words text-sm font-semibold">
                    {stat.value}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Provider rating */}
          {isProvider && participantStats.rating !== undefined && (
            <div className="flex items-center justify-between rounded-lg border p-3">
              <div className="flex items-center gap-2">
                <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />

                <span className="font-semibold">
                  {participantStats.rating.toFixed(1)} / 5
                </span>
              </div>

              <span className="text-sm text-muted-foreground">
                {participantStats.totalReviews ?? 0} reviews
              </span>
            </div>
          )}

          {/* View profile */}
          <Button
            variant="outline"
            className="w-full"
            onClick={handleViewProfile}
          >
            <UserRound className="mr-2 h-4 w-4" />
            View Full Profile
          </Button>
        </CardContent>
      </Card>

      {/* Provider Profile Modal */}
      {isProvider && (
        <ProviderProfileModal
          providerId={participant._id}
          open={isProfileModalOpen}
          onClose={() => setIsProfileModalOpen(false)}
        />
      )}

      {/* Client Profile Modal */}
      {isClient && (
        <ClientProfileModal
          clientId={participant._id}
          open={isProfileModalOpen}
          onClose={() => setIsProfileModalOpen(false)}
        />
      )}
    </>
  );
};

export default OrderParticipant;
