import type {
  Order,
} from '../models/order.model';

import type {
  CustomerProfile,
  EditableCustomerProfile,
} from '../models/profile.model';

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
  profile: CustomerProfile;
  updatedFields: Array<
    keyof EditableCustomerProfile
  >;
}

export type NavigationSource =
  | 'elan-catalog'
  | 'elan-cart-checkout'
  | 'elan-account';

export interface NavigateDetail {
  path: string;
  replace?: boolean;
  source?: NavigationSource;
}

export interface OrderCompletedDetail {
  source: 'elan-cart-checkout';
  orderId: string;
  total: number;
  itemCount: number;
  currency: string;
  placedAt: string;
}

export interface OrderHistoryUpdatedDetail {
  order: Order;
  orders: Order[];
  totalOrders: number;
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

export type AddToCartSource =
  | 'wishlist'
  | 'catalog'
  | 'product-details';

export interface AddToCartDetail {
  productId: string;
  name: string;
  price: number;
  currency: string;
  imageUrl: string;
  quantity: number;
  selectedColor?: string;
  selectedSize?: string;
  source: AddToCartSource;
}

export interface ReviewSubmittedDetail {
  review: Review;
  reviews: Review[];
  summary: ReviewSummary;
}