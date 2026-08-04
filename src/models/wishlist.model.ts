export interface WishlistItem {
  id: string;
  productId: string;
  name: string;
  category: string;
  imageUrl: string;
  price: number;
  originalPrice?: number;
  currency: string;
  brand?: string;
  color?: string;
  size?: string;
  inStock: boolean;
  addedAt: string;
}

export interface WishlistItemInput {
  productId: string;
  name: string;
  category: string;
  imageUrl: string;
  price: number;
  originalPrice?: number;
  currency?: string;
  brand?: string;
  color?: string;
  size?: string;
  inStock?: boolean;
}

export interface WishlistSummary {
  totalItems: number;
  availableItems: number;
  unavailableItems: number;
}