import { mockWishlistItems } from '../data/mock-wishlist';
import type {
  WishlistItem,
  WishlistItemInput,
  WishlistSummary,
} from '../models/wishlist.model';

const WISHLIST_STORAGE_KEY = 'elan_wishlist';

class WishlistService {
  getItems(): WishlistItem[] {
    const storedItems = localStorage.getItem(WISHLIST_STORAGE_KEY);

    if (!storedItems) {
      const initialItems = this.cloneItems(mockWishlistItems);
      this.saveItems(initialItems);

      return initialItems;
    }

    try {
      const parsedItems: unknown = JSON.parse(storedItems);

      if (!Array.isArray(parsedItems)) {
        return this.restoreMockItems();
      }

      return parsedItems
        .filter((item): item is WishlistItem =>
          this.isValidWishlistItem(item),
        )
        .sort(
          (firstItem, secondItem) =>
            new Date(secondItem.addedAt).getTime() -
            new Date(firstItem.addedAt).getTime(),
        );
    } catch (error: unknown) {
      console.error('Failed to parse wishlist items.', error);

      return this.restoreMockItems();
    }
  }

  getItemByProductId(productId: string): WishlistItem | undefined {
    return this.getItems().find((item) => item.productId === productId);
  }

  addItem(input: WishlistItemInput): WishlistItem {
    const items = this.getItems();
    const existingItem = items.find(
      (item) => item.productId === input.productId,
    );

    if (existingItem) {
      return existingItem;
    }

    const newItem: WishlistItem = {
      id: this.createId(),
      productId: input.productId,
      name: input.name.trim(),
      category: input.category.trim(),
      imageUrl: input.imageUrl.trim(),
      price: input.price,
      originalPrice: input.originalPrice,
      currency: input.currency?.trim() || 'USD',
      brand: input.brand?.trim() || undefined,
      color: input.color?.trim() || undefined,
      size: input.size?.trim() || undefined,
      inStock: input.inStock ?? true,
      addedAt: new Date().toISOString(),
    };

    const updatedItems = [newItem, ...items];

    this.saveItems(updatedItems);

    return newItem;
  }

  removeItem(productId: string): WishlistItem | undefined {
    const items = this.getItems();
    const removedItem = items.find(
      (item) => item.productId === productId,
    );

    if (!removedItem) {
      return undefined;
    }

    const updatedItems = items.filter(
      (item) => item.productId !== productId,
    );

    this.saveItems(updatedItems);

    return removedItem;
  }

  toggleItem(input: WishlistItemInput): {
    item: WishlistItem;
    added: boolean;
  } {
    const existingItem = this.getItemByProductId(input.productId);

    if (existingItem) {
      this.removeItem(input.productId);

      return {
        item: existingItem,
        added: false,
      };
    }

    return {
      item: this.addItem(input),
      added: true,
    };
  }

  isInWishlist(productId: string): boolean {
    return this.getItems().some(
      (item) => item.productId === productId,
    );
  }

  clearWishlist(): void {
    this.saveItems([]);
  }

  getSummary(items: WishlistItem[] = this.getItems()): WishlistSummary {
    const availableItems = items.filter(
      (item) => item.inStock,
    ).length;

    return {
      totalItems: items.length,
      availableItems,
      unavailableItems: items.length - availableItems,
    };
  }

  resetToMockData(): WishlistItem[] {
    return this.restoreMockItems();
  }

  private saveItems(items: WishlistItem[]): void {
    try {
      localStorage.setItem(
        WISHLIST_STORAGE_KEY,
        JSON.stringify(items),
      );
    } catch (error: unknown) {
      console.error('Failed to save wishlist items.', error);
    }
  }

  private restoreMockItems(): WishlistItem[] {
    const restoredItems = this.cloneItems(mockWishlistItems);

    this.saveItems(restoredItems);

    return restoredItems;
  }

  private cloneItems(items: WishlistItem[]): WishlistItem[] {
    return items.map((item) => ({ ...item }));
  }

  private createId(): string {
    if (
      typeof crypto !== 'undefined' &&
      typeof crypto.randomUUID === 'function'
    ) {
      return crypto.randomUUID();
    }

    return `wishlist-${Date.now()}-${Math.random()
      .toString(16)
      .slice(2)}`;
  }

  private isValidWishlistItem(
    value: unknown,
  ): value is WishlistItem {
    if (!value || typeof value !== 'object') {
      return false;
    }

    const item = value as Partial<WishlistItem>;

    return (
      typeof item.id === 'string' &&
      typeof item.productId === 'string' &&
      typeof item.name === 'string' &&
      typeof item.category === 'string' &&
      typeof item.imageUrl === 'string' &&
      typeof item.price === 'number' &&
      Number.isFinite(item.price) &&
      typeof item.currency === 'string' &&
      typeof item.inStock === 'boolean' &&
      typeof item.addedAt === 'string'
    );
  }
}

export const wishlistService = new WishlistService();