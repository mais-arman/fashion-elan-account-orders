import type {
  Review,
  ReviewSummary,
} from '../models/review.model';

import type {
  User,
} from '../models/user.model';

import type {
  WishlistItem,
  WishlistItemInput,
  WishlistSummary,
} from '../models/wishlist.model';

export interface UserLoggedInDetail {
  user: User;
}

export interface UserRegisteredDetail {
  user: User;
}

export interface UserLoggedOutDetail {
  userId: string;
}

export interface ProfileUpdatedDetail {
  user: User;
}

export interface NavigateDetail {
  path: string;
  replace?: boolean;
}

export interface WishlistItemAddedDetail {
  item: WishlistItemInput;
}

export interface WishlistItemRemovedDetail {
  productId: string;
  item: WishlistItem;
}

export interface WishlistUpdatedDetail {
  items: WishlistItem[];
  summary: WishlistSummary;
}

export interface AddToCartDetail {
  productId: string;
  name: string;
  price: number;
  currency: string;
  imageUrl: string;
  quantity: number;
  selectedColor?: string;
  selectedSize?: string;
  source: 'wishlist';
}

export interface ReviewSubmittedDetail {
  review: Review;
  reviews: Review[];
  summary: ReviewSummary;
}