export type ReviewStatus =
  | 'published';

export interface Review {
  id: string;
  userId: string;
  reviewerName: string;

  orderId: string;
  orderNumber: string;

  productId: string;
  productName: string;
  productImageUrl: string;

  rating: number;
  title: string;
  comment: string;

  status: ReviewStatus;

  createdAt: string;
  updatedAt: string;
}

export interface ReviewInput {
  userId: string;
  reviewerName: string;

  orderId: string;
  orderNumber: string;

  productId: string;
  productName: string;
  productImageUrl: string;

  rating: number;
  title: string;
  comment: string;
}

export interface ReviewSummary {
  totalReviews: number;
  averageRating: number;
  fiveStarReviews: number;
}

export interface ReviewableProduct {
  orderId: string;
  orderNumber: string;

  productId: string;
  productName: string;
  productImageUrl: string;

  size: string;
  color: string;

  purchasedAt: string;
}