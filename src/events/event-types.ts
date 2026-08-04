import type {
  WishlistItem,
  WishlistItemInput,
  WishlistSummary,
} from '../models/wishlist.model';

import type {
  User,
} from '../models/user.model';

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