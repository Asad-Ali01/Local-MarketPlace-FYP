
export interface IOrderParticipant {
  _id: string;
  name: string;
  avatar?: {
    url: string;
    public_id: string;
  };
  createdAt: string;
}

export interface IParticipantStats {
  totalOrdersCompleted: number;
  revenue?: number;
  moneySpent?: number;
  rating?: number;
  totalReviews?: number;
}

export interface OrderParticipantProps {
  participant: IOrderParticipant;
  participantRole: "client" | "provider";
  participantStats: IParticipantStats;
}
