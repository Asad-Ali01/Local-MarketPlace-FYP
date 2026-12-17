
export interface IUserProfile {
  _id: string;
  name: string;
  avatar?: {
    url: string;
    publicId?: string;
  };
  createdAt: string;
}

export interface IClientProfileStats {
  totalOrders: number;
  completedOrders: number;
  cancelledOrders: number;
  totalSpent: number;
}

export interface IGetClientProfileResponse {
  success: boolean;
  message: string;
  data: {
    client: IUserProfile;
    stats: IClientProfileStats;
  };
}
export interface IProviderProfileStats {
  totalOrders: number;
  completedOrders: number;
  totalEarnings: number;
  averageRating: number;
  cancelledOrders:number;
  totalReviews: number;
  totalGigs: number;
}
export interface IGetProviderProfileResponse {
  success: boolean;
  message: string;
  data: {
    provider: IUserProfile;
    stats: IProviderProfileStats;
  };
}



