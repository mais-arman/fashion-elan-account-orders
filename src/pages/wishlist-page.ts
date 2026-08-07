import {
  LitElement,
  css,
  html,
  nothing,
} from 'lit';

import {
  customElement,
  property,
  state,
} from 'lit/decorators.js';

import '../components/account/account-layout';
import '../components/shared/elan-empty-state';
import '../components/shared/elan-loading-state';
import '../components/shared/elan-page-container';
import '../components/shared/elan-section-header';
import '../components/shared/elan-surface-card';
import '../components/wishlist';

import type {
  WishlistAddToCartRequestedDetail,
  WishlistRemoveRequestedDetail,
} from '../components/wishlist/wishlist-card';

import type {
  WishlistClearRequestedDetail,
  WishlistSearchChangedDetail,
  WishlistSortChangedDetail,
  WishlistSortOption,
} from '../components/wishlist/wishlist-toolbar';

import {
  APP_EVENTS,
} from '../events/event-names';

import type {
  AddToCartDetail,
  WishlistItemAddedDetail,
  WishlistItemRemovedDetail,
  WishlistUpdatedDetail,
} from '../events/event-types';

import type {
  CustomerProfile,
} from '../models/profile.model';

import type {
  WishlistItem,
  WishlistSummary,
} from '../models/wishlist.model';

import {
  ProfileError,
  profileService,
} from '../services/profile.service';

import {
  wishlistService,
} from '../services/wishlist.service';

type WishlistMessageType =
  | 'success'
  | 'error'
  | '';

@customElement('elan-wishlist-page')
export class ElanWishlistPage extends LitElement {
  @property({ type: String, reflect: true })
  route = '';

  @state()
  private wishlistItems: WishlistItem[] = [];

  @state()
  private profile: CustomerProfile | null = null;

  @state()
  private searchTerm = '';

  @state()
  private sortBy: WishlistSortOption = 'newest';

  @state()
  private isLoading = true;

  @state()
  private removingProductId = '';

  @state()
  private message = '';

  @state()
  private messageType: WishlistMessageType = '';

  private messageTimeoutId: number | undefined;

  static styles = css`
    :host {
      display: block;
      min-height: 100%;
      background: var(
        --elan-color-background,
        var(--color-background, #fff9f6)
      );
      color: var(
        --elan-color-text,
        var(--color-text, #211a1d)
      );
      box-sizing: border-box;
    }

    * {
      box-sizing: border-box;
    }

    .page-content {
      display: flex;
      min-width: 0;
      flex-direction: column;
      gap: 24px;
    }

    .header-card {
      display: flex;
      flex-direction: column;
      gap: 22px;
    }

    .message {
      border: 1px solid transparent;
      border-radius: 12px;
      padding: 14px 16px;
      font-size: 0.9rem;
      font-weight: 500;
      line-height: 1.5;
    }

    .message.success {
      border-color: rgb(32 115 74 / 18%);
      background: rgb(32 115 74 / 9%);
      color: #175f3b;
    }

    .message.error {
      border-color: rgb(186 26 26 / 18%);
      background: rgb(186 26 26 / 9%);
      color: var(
        --elan-color-error,
        var(--color-error, #ba1a1a)
      );
    }

    .results-summary {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      color: var(
        --elan-color-text-muted,
        var(--color-text-muted, #6f6267)
      );
      font-size: 0.85rem;
      line-height: 1.5;
    }

    .results-summary p {
      margin: 0;
    }

    .active-search {
      overflow: hidden;
      font-weight: 600;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .empty-card {
      overflow: hidden;
    }

    @media (max-width: 600px) {
      .page-content {
        gap: 18px;
      }

      .header-card {
        gap: 18px;
      }

      .results-summary {
        align-items: flex-start;
        flex-direction: column;
        gap: 4px;
      }

      .active-search {
        max-width: 100%;
        white-space: normal;
      }
    }
  `;

  connectedCallback(): void {
    super.connectedCallback();

    window.addEventListener(
      APP_EVENTS.WISHLIST_ITEM_ADDED,
      this.handleExternalWishlistItemAdded as EventListener,
    );

    this.loadPageData();
  }

  disconnectedCallback(): void {
    window.removeEventListener(
      APP_EVENTS.WISHLIST_ITEM_ADDED,
      this.handleExternalWishlistItemAdded as EventListener,
    );

    if (this.messageTimeoutId !== undefined) {
      window.clearTimeout(this.messageTimeoutId);
    }

    super.disconnectedCallback();
  }

  render() {
    if (this.isLoading) {
      return html`
        <elan-page-container size="wide">
          <elan-loading-state
            label="Loading your wishlist..."
          ></elan-loading-state>
        </elan-page-container>
      `;
    }

    return html`
      <elan-page-container size="wide">
        <elan-account-layout
          .currentPath=${this.currentPath}
          .basePath=${this.accountBasePath}
          .userName=${this.displayName}
          .userEmail=${this.profile?.email ?? ''}
          .avatarUrl=${this.profile?.avatarUrl ?? ''}
        >
          <div
            class="page-content"
            @wishlist-remove-requested=${
              this.handleRemoveRequested
            }
            @wishlist-add-to-cart-requested=${
              this.handleAddToCartRequested
            }
            @wishlist-clear-requested=${
              this.handleClearRequested
            }
          >
            ${this.message
              ? html`
                  <div
                    class="message ${this.messageType}"
                    role=${this.messageType === 'error'
                      ? 'alert'
                      : 'status'}
                    aria-live="polite"
                  >
                    ${this.message}
                  </div>
                `
              : nothing}

            <elan-surface-card
              padding="large"
              ariaLabel="Wishlist"
            >
              <div class="header-card">
                <elan-section-header
                  heading="My wishlist"
                  description="Keep your favorite ELAN pieces together and move them to your cart when you are ready."
                  eyebrow="Saved styles"
                  .headingLevel=${1}
                ></elan-section-header>

                <wishlist-toolbar
                  .summary=${this.wishlistSummary}
                  .searchTerm=${this.searchTerm}
                  .sortBy=${this.sortBy}
                  .disabled=${this.isLoading}
                  @wishlist-search-changed=${
                    this.handleSearchChanged
                  }
                  @wishlist-sort-changed=${
                    this.handleSortChanged
                  }
                ></wishlist-toolbar>

                ${this.wishlistItems.length > 0
                  ? html`
                      <div
                        class="results-summary"
                        aria-live="polite"
                      >
                        <p>
                          Showing
                          ${this.displayedItems.length}
                          of
                          ${this.wishlistItems.length}
                          saved items
                        </p>

                        ${this.searchTerm
                          ? html`
                              <p class="active-search">
                                Search:
                                “${this.searchTerm}”
                              </p>
                            `
                          : nothing}
                      </div>
                    `
                  : nothing}
              </div>
            </elan-surface-card>

            ${this.renderWishlistContent()}
          </div>
        </elan-account-layout>
      </elan-page-container>
    `;
  }

  private renderWishlistContent() {
    if (this.wishlistItems.length === 0) {
      return html`
        <elan-surface-card
          class="empty-card"
          padding="none"
          ariaLabel="Empty wishlist"
        >
          <elan-empty-state
            icon="favorite"
            heading="Your wishlist is empty"
            description="Save products you love from the catalog and they will appear here."
          ></elan-empty-state>
        </elan-surface-card>
      `;
    }

    if (this.displayedItems.length === 0) {
      return html`
        <elan-surface-card
          class="empty-card"
          padding="none"
          ariaLabel="No wishlist search results"
        >
          <elan-empty-state
            icon="search_off"
            heading="No saved items found"
            description="Try searching with another product name, brand, or category."
            compact
          ></elan-empty-state>
        </elan-surface-card>
      `;
    }

    return html`
      <wishlist-grid
        .items=${this.displayedItems}
        .removingProductId=${this.removingProductId}
      ></wishlist-grid>
    `;
  }

  private loadPageData(): void {
    this.isLoading = true;
    this.clearMessage();

    try {
      this.profile = profileService.getProfile();
      this.refreshWishlistItems();
    } catch (error: unknown) {
      if (error instanceof ProfileError) {
        this.showMessage(error.message, 'error');
      } else {
        this.showMessage(
          'Unable to load your wishlist.',
          'error',
        );
      }
    } finally {
      this.isLoading = false;
    }
  }

  private refreshWishlistItems(): void {
    this.wishlistItems = wishlistService.getItems();
  }

  private get displayedItems(): WishlistItem[] {
    const normalizedSearch = this.searchTerm
      .trim()
      .toLowerCase();

    const filteredItems = this.wishlistItems.filter(
      (item) => {
        if (!normalizedSearch) {
          return true;
        }

        const searchableValues = [
          item.name,
          item.brand ?? '',
          item.category,
          item.color ?? '',
          item.size ?? '',
        ];

        return searchableValues.some((value) =>
          value
            .toLowerCase()
            .includes(normalizedSearch),
        );
      },
    );

    return [...filteredItems].sort(
      (firstItem, secondItem) => {
        switch (this.sortBy) {
          case 'oldest':
            return (
              this.getDateValue(firstItem.addedAt) -
              this.getDateValue(secondItem.addedAt)
            );

          case 'price-low-high':
            return firstItem.price - secondItem.price;

          case 'price-high-low':
            return secondItem.price - firstItem.price;

          case 'name-a-z':
            return firstItem.name.localeCompare(
              secondItem.name,
              'en',
              {
                sensitivity: 'base',
              },
            );

          case 'newest':
          default:
            return (
              this.getDateValue(secondItem.addedAt) -
              this.getDateValue(firstItem.addedAt)
            );
        }
      },
    );
  }

  private get wishlistSummary(): WishlistSummary {
    return wishlistService.getSummary(
      this.wishlistItems,
    );
  }

  private get displayName(): string {
    if (!this.profile) {
      return 'ELAN Customer';
    }

    return (
      [
        this.profile.firstName,
        this.profile.lastName,
      ]
        .filter(Boolean)
        .join(' ')
        .trim() || 'ELAN Customer'
    );
  }

  private get currentPath(): string {
    const providedRoute = this.route.trim();

    return providedRoute || window.location.pathname;
  }

  private get accountBasePath(): string {
    return this.currentPath.startsWith('/account')
      ? '/account'
      : '';
  }

  private handleExternalWishlistItemAdded = (
    event: Event,
  ): void => {
    const customEvent =
      event as CustomEvent<WishlistItemAddedDetail>;

    const input = customEvent.detail?.item;

    if (!this.isValidIncomingItem(input)) {
      this.showMessage(
        'The product could not be added to your wishlist.',
        'error',
      );

      return;
    }

    try {
      const existingItem =
        wishlistService.getItemByProductId(
          input.productId,
        );

      if (existingItem) {
        this.refreshWishlistItems();

        this.showMessage(
          `${existingItem.name} is already in your wishlist.`,
          'success',
        );

        return;
      }

      const addedItem =
        wishlistService.addItem(input);

      this.refreshWishlistItems();
      this.dispatchWishlistUpdated();

      this.showMessage(
        `${addedItem.name} was added to your wishlist.`,
        'success',
      );
    } catch (error: unknown) {
      console.error(
        'Failed to add wishlist item.',
        error,
      );

      this.showMessage(
        'The product could not be added to your wishlist.',
        'error',
      );
    }
  };

  private handleRemoveRequested(
    event: CustomEvent<WishlistRemoveRequestedDetail>,
  ): void {
    event.stopPropagation();

    const item = event.detail.item;

    if (!item || this.removingProductId) {
      return;
    }

    this.removingProductId = item.productId;

    try {
      const removedItem =
        wishlistService.removeItem(
          item.productId,
        );

      if (!removedItem) {
        this.showMessage(
          'This product is no longer in your wishlist.',
          'error',
        );

        return;
      }

      this.refreshWishlistItems();

      this.dispatchEvent(
        new CustomEvent<WishlistItemRemovedDetail>(
          APP_EVENTS.WISHLIST_ITEM_REMOVED,
          {
            detail: {
              productId: removedItem.productId,
              item: removedItem,
            },
            bubbles: true,
            composed: true,
          },
        ),
      );

      this.dispatchWishlistUpdated();

      this.showMessage(
        `${removedItem.name} was removed from your wishlist.`,
        'success',
      );
    } catch (error: unknown) {
      console.error(
        'Failed to remove wishlist item.',
        error,
      );

      this.showMessage(
        'The product could not be removed.',
        'error',
      );
    } finally {
      this.removingProductId = '';
    }
  }

  private handleAddToCartRequested(
    event: CustomEvent<WishlistAddToCartRequestedDetail>,
  ): void {
    event.stopPropagation();

    const item = event.detail.item;

    if (!item.inStock) {
      this.showMessage(
        `${item.name} is currently unavailable.`,
        'error',
      );

      return;
    }

    const detail: AddToCartDetail = {
      productId: item.productId,
      name: item.name,
      price: item.price,
      currency: item.currency,
      imageUrl: item.imageUrl,
      quantity: 1,
      selectedColor: item.color,
      selectedSize: item.size,
      source: 'wishlist',
    };

    this.dispatchEvent(
      new CustomEvent<AddToCartDetail>(
        APP_EVENTS.ADD_TO_CART,
        {
          detail,
          bubbles: true,
          composed: true,
        },
      ),
    );

    this.showMessage(
      `${item.name} was sent to your cart.`,
      'success',
    );
  }

  private handleClearRequested(
    event: CustomEvent<WishlistClearRequestedDetail>,
  ): void {
    event.stopPropagation();

    if (this.wishlistItems.length === 0) {
      return;
    }

    try {
      wishlistService.clearWishlist();

      this.wishlistItems = [];
      this.searchTerm = '';

      this.dispatchWishlistUpdated();

      this.showMessage(
        'Your wishlist was cleared.',
        'success',
      );
    } catch (error: unknown) {
      console.error(
        'Failed to clear wishlist.',
        error,
      );

      this.showMessage(
        'Your wishlist could not be cleared.',
        'error',
      );
    }
  }

  private handleSearchChanged(
    event: CustomEvent<WishlistSearchChangedDetail>,
  ): void {
    event.stopPropagation();

    this.searchTerm =
      event.detail.searchTerm;
  }

  private handleSortChanged(
    event: CustomEvent<WishlistSortChangedDetail>,
  ): void {
    event.stopPropagation();

    this.sortBy =
      event.detail.sortBy;
  }

  private dispatchWishlistUpdated(): void {
    const detail: WishlistUpdatedDetail = {
      items: [...this.wishlistItems],
      summary: this.wishlistSummary,
    };

    this.dispatchEvent(
      new CustomEvent<WishlistUpdatedDetail>(
        APP_EVENTS.WISHLIST_UPDATED,
        {
          detail,
          bubbles: true,
          composed: true,
        },
      ),
    );
  }

  private isValidIncomingItem(
    value: unknown,
  ): value is WishlistItemAddedDetail['item'] {
    if (!value || typeof value !== 'object') {
      return false;
    }

    const item =
      value as Partial<
        WishlistItemAddedDetail['item']
      >;

    return (
      typeof item.productId === 'string' &&
      item.productId.trim().length > 0 &&
      typeof item.name === 'string' &&
      item.name.trim().length > 0 &&
      typeof item.category === 'string' &&
      item.category.trim().length > 0 &&
      typeof item.imageUrl === 'string' &&
      item.imageUrl.trim().length > 0 &&
      typeof item.price === 'number' &&
      Number.isFinite(item.price) &&
      item.price >= 0
    );
  }

  private showMessage(
    message: string,
    type: Exclude<WishlistMessageType, ''>,
  ): void {
    if (this.messageTimeoutId !== undefined) {
      window.clearTimeout(
        this.messageTimeoutId,
      );
    }

    this.message = message;
    this.messageType = type;

    this.messageTimeoutId =
      window.setTimeout(() => {
        this.clearMessage();
      }, 3500);
  }

  private clearMessage(): void {
    if (this.messageTimeoutId !== undefined) {
      window.clearTimeout(
        this.messageTimeoutId,
      );

      this.messageTimeoutId = undefined;
    }

    this.message = '';
    this.messageType = '';
  }

  private getDateValue(
    dateValue: string,
  ): number {
    const timestamp =
      new Date(dateValue).getTime();

    return Number.isNaN(timestamp)
      ? 0
      : timestamp;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'elan-wishlist-page':
      ElanWishlistPage;
  }
}