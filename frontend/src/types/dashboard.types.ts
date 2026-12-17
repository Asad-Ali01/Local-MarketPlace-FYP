
export interface IClientDashboardStats {
  totalOrders: number;
  activeOrders: number;
  completedOrders: number;
  totalSpent: number;
}

export interface IClientDashboardOrder {
  _id: string;
  title: string;
  orderNumber: string;
  status:
    | "pending"
    | "in_progress"
    | "delivered"
    | "completed"
    | "cancelled"
    | "revision";
  price: number;
  createdAt: string;
}

// Monthly graph data
export interface IMonthlyStats {
  month: string; // Example: "2026-12"
  totalOrders: number;
  totalSpent: number;
}

export interface IClientDashboardData {
  stats: IClientDashboardStats;
  recentOrders: IClientDashboardOrder[];
  monthlyStats: IMonthlyStats[];
}

export interface IGetClientDashboardResponse {
  success: boolean;
  message: string;
  data: IClientDashboardData;
}


export interface IProviderDashboardStats {
  totalGigs: number;
  totalOrders: number;
  activeOrders: number;
  completedOrders: number;
  totalEarnings: number;
  averageRating: number;
  totalReviews: number;
}

export interface IProviderDashboardOrder {
  _id: string;
  title: string;
  orderNumber: string;
  status:
    | "pending"
    | "in_progress"
    | "delivered"
    | "completed"
    | "cancelled"
    | "revision";
  price: number;
  createdAt: string;
}

export interface IProviderDashboardProposal {
  _id: string;
  job: {
    _id: string;
    title: string;
  };
  status: "PENDING" | "ACCEPTED" | "REJECTED" | "WITHDRAWN";
  proposedBudget: number;
  budgetType: "fixed" | "hourly";
  estimatedDuration: {
    value: number;
    unit: "days" | "weeks" | "months";
  };
  createdAt: string;
}

export interface IProviderMonthlyStats {
  month: string; // YYYY-MM
  totalOrders: number;
  totalEarnings: number;
}

export interface IProviderDashboardData {
  stats: IProviderDashboardStats;
  recentOrders: IProviderDashboardOrder[];
  recentProposals: IProviderDashboardProposal[];
  monthlyStats: IProviderMonthlyStats[];
}

export interface IGetProviderDashboardResponse {
  success: boolean;
  message: string;
  data: IProviderDashboardData;
}