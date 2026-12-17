import type { IAvatar } from "./gig.types";

export interface ICreateReviewArgs {
  orderId: string;
  data: {
    rating: number;
    comment?: string;
  };
}

export interface IReview {
  _id: string;
  order: string;
  client: {
    _id:string;
    name:string;
    avatar:IAvatar;
  };
  provider: string;
  rating: number;
  comment?: string;
  createdAt: string;
  updatedAt: string;
}


export interface IUpdateReviewArgs {
  reviewId: string;
  data: {
    rating?: number;
    comment?: string;
  };
}
export interface IDistribution{
  star:number;
  count:number;
  percentage:number;
}
export interface IProviderReviewsResponse {
  reviews: IReview[];
  stats:{
    totalReviews: number;
    averageRating: number;
    ratingDistribution:IDistribution[]
  }
  pagination: {
    currentPage: number;
    limit: number;
    totalPages: number;
    hasNextPage:boolean;
    hasPreviousPage:boolean;
  };
}

export interface IRatingDistribution {
  star: number;
  count: number;
  percentage: number;
}

export interface IProviderReviewStats {
  averageRating: number;
  totalReviews: number;
  ratingDistribution: IRatingDistribution[];
}

export interface IReviewPagination {
  currentPage: number;
  limit: number;
  totalReviews: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface IGetProviderReviewsResponse {
  reviews: IReview[];
  stats: IProviderReviewStats;
  pagination: IReviewPagination;
}
