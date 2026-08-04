import { LitElement, css, html, nothing } from 'lit';
import { customElement, property } from 'lit/decorators.js';

import '@material/web/button/filled-button.js';
import '@material/web/iconbutton/icon-button.js';

import type { WishlistItem } from '../../models/wishlist.model';

export interface WishlistRemoveRequestedDetail {
  item: WishlistItem;
}

export interface WishlistAddToCartRequestedDetail {
  item: WishlistItem;
}

@customElement('wishlist-card')
export class WishlistCard extends LitElement {
  @property({ attribute: false })
  item: WishlistItem | null = null;

  @property({ type: Boolean })
  removing = false;

  static styles = css`
    :host {
      display: block;
      min-width: 0;
    }

    * {
      box-sizing: border-box;
    }

    .card {
      position: relative;
      display: flex;
      height: 100%;
      min-width: 0;
      flex-direction: column;
      overflow: hidden;
      border: 1px solid var(--elan-outline-variant, #e9dfe2);
      border-radius: 16px;
      background: var(--elan-surface, #ffffff);
      box-shadow:
        0 1px 2px rgb(33 26 29 / 5%),
        0 4px 14px rgb(33 26 29 / 6%);
      transition:
        border-color 160ms ease,
        box-shadow 160ms ease,
        transform 160ms ease;
    }

    .card:hover {
      border-color: color-mix(
        in srgb,
        var(--elan-primary, #7b1e3a) 28%,
        var(--elan-outline-variant, #e9dfe2)
      );
      box-shadow:
        0 2px 4px rgb(33 26 29 / 6%),
        0 10px 28px rgb(33 26 29 / 10%);
      transform: translateY(-2px);
    }

    .image-container {
      position: relative;
      aspect-ratio: 4 / 5;
      overflow: hidden;
      background: var(--elan-surface-container, #f8f1ee);
    }

    .product-image {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 240ms ease;
    }

    .card:hover .product-image {
      transform: scale(1.025);
    }

    .remove-button {
      position: absolute;
      top: 12px;
      right: 12px;
      z-index: 2;
      display: grid;
      width: 40px;
      height: 40px;
      place-items: center;
      border: 1px solid rgb(255 255 255 / 72%);
      border-radius: 50%;
      background: rgb(255 255 255 / 92%);
      box-shadow: 0 3px 12px rgb(33 26 29 / 14%);
      color: var(--elan-primary, #7b1e3a);
      backdrop-filter: blur(8px);
    }

    .remove-button md-icon-button {
      width: 40px;
      height: 40px;
      --md-icon-button-icon-color: var(--elan-primary, #7b1e3a);
      --md-icon-button-hover-icon-color: var(--elan-error, #ba1a1a);
      --md-icon-button-pressed-icon-color: var(--elan-error, #ba1a1a);
    }

    .remove-button[aria-disabled='true'] {
      cursor: wait;
      opacity: 0.62;
      pointer-events: none;
    }

    .discount-badge,
    .stock-badge {
      position: absolute;
      left: 12px;
      z-index: 1;
      display: inline-flex;
      min-height: 28px;
      align-items: center;
      justify-content: center;
      border-radius: 999px;
      padding: 5px 10px;
      font-size: 0.75rem;
      font-weight: 700;
      line-height: 1;
      letter-spacing: 0.01em;
    }

    .discount-badge {
      top: 12px;
      background: var(--elan-primary, #7b1e3a);
      color: var(--elan-on-primary, #ffffff);
    }

    .stock-badge {
      bottom: 12px;
      background: rgb(33 26 29 / 86%);
      color: #ffffff;
      backdrop-filter: blur(8px);
    }

    .content {
      display: flex;
      flex: 1;
      min-width: 0;
      flex-direction: column;
      gap: 12px;
      padding: 18px;
    }

    .brand {
      overflow: hidden;
      color: var(--elan-primary, #7b1e3a);
      font-size: 0.75rem;
      font-weight: 700;
      line-height: 1.3;
      letter-spacing: 0.08em;
      text-overflow: ellipsis;
      text-transform: uppercase;
      white-space: nowrap;
    }

    .name {
      display: -webkit-box;
      min-height: 48px;
      margin: 0;
      overflow: hidden;
      color: var(--elan-on-surface, #211a1d);
      font-size: 1.05rem;
      font-weight: 600;
      line-height: 1.45;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 2;
    }

    .category {
      overflow: hidden;
      margin: -6px 0 0;
      color: var(--elan-muted, #6f6267);
      font-size: 0.84rem;
      line-height: 1.4;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .options {
      display: flex;
      min-height: 28px;
      flex-wrap: wrap;
      gap: 8px;
    }

    .option {
      display: inline-flex;
      align-items: center;
      border: 1px solid var(--elan-outline-variant, #e9dfe2);
      border-radius: 999px;
      background: var(--elan-surface-container-low, #fff9f6);
      padding: 4px 9px;
      color: var(--elan-muted, #6f6267);
      font-size: 0.75rem;
      line-height: 1.2;
    }

    .price-row {
      display: flex;
      min-height: 28px;
      align-items: baseline;
      flex-wrap: wrap;
      gap: 8px;
      margin-top: auto;
    }

    .current-price {
      color: var(--elan-on-surface, #211a1d);
      font-size: 1.12rem;
      font-weight: 750;
      line-height: 1.2;
    }

    .original-price {
      color: var(--elan-muted, #6f6267);
      font-size: 0.88rem;
      line-height: 1.2;
      text-decoration: line-through;
    }

    .action {
      width: 100%;
      margin-top: 2px;
      --md-filled-button-container-color: var(--elan-primary, #7b1e3a);
      --md-filled-button-label-text-color: var(
        --elan-on-primary,
        #ffffff
      );
      --md-filled-button-container-shape: 12px;
      --md-filled-button-label-text-font: Roboto, sans-serif;
      --md-filled-button-label-text-weight: 600;
    }

    .action[disabled] {
      --md-filled-button-disabled-container-color: #e7dfe1;
      --md-filled-button-disabled-label-text-color: #76696e;
      opacity: 1;
    }

    .material-symbols-outlined {
      font-family: 'Material Symbols Outlined';
      font-size: 20px;
      font-style: normal;
      font-weight: normal;
      line-height: 1;
      letter-spacing: normal;
      text-transform: none;
      white-space: nowrap;
      word-wrap: normal;
      direction: ltr;
      font-feature-settings: 'liga';
      -webkit-font-feature-settings: 'liga';
      -webkit-font-smoothing: antialiased;
    }

    @media (max-width: 600px) {
      .content {
        gap: 10px;
        padding: 14px;
      }

      .name {
        min-height: 44px;
        font-size: 0.98rem;
      }

      .remove-button {
        top: 10px;
        right: 10px;
      }

      .discount-badge {
        top: 10px;
        left: 10px;
      }

      .stock-badge {
        bottom: 10px;
        left: 10px;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .card,
      .product-image {
        transition: none;
      }

      .card:hover {
        transform: none;
      }

      .card:hover .product-image {
        transform: none;
      }
    }
  `;

  render() {
    if (!this.item) {
      return nothing;
    }

    const discountPercentage = this.getDiscountPercentage();

    return html`
      <article class="card">
        <div class="image-container">
          <img
            class="product-image"
            src=${this.item.imageUrl}
            alt=${this.item.name}
            loading="lazy"
            @error=${this.handleImageError}
          />

          ${discountPercentage
            ? html`
                <span class="discount-badge">
                  ${discountPercentage}% OFF
                </span>
              `
            : nothing}

          ${!this.item.inStock
            ? html`
                <span class="stock-badge">Out of stock</span>
              `
            : nothing}

          <div
            class="remove-button"
            aria-disabled=${String(this.removing)}
          >
            <md-icon-button
              aria-label=${`Remove ${this.item.name} from wishlist`}
              title="Remove from wishlist"
              ?disabled=${this.removing}
              @click=${this.handleRemove}
            >
              <span class="material-symbols-outlined">
                ${this.removing ? 'progress_activity' : 'favorite'}
              </span>
            </md-icon-button>
          </div>
        </div>

        <div class="content">
          ${this.item.brand
            ? html`<span class="brand">${this.item.brand}</span>`
            : nothing}

          <h3 class="name">${this.item.name}</h3>

          <p class="category">${this.item.category}</p>

          <div class="options">
            ${this.item.color
              ? html`
                  <span class="option">
                    Color: ${this.item.color}
                  </span>
                `
              : nothing}

            ${this.item.size
              ? html`
                  <span class="option">
                    Size: ${this.item.size}
                  </span>
                `
              : nothing}
          </div>

          <div class="price-row">
            <span class="current-price">
              ${this.formatPrice(
                this.item.price,
                this.item.currency,
              )}
            </span>

            ${this.hasDiscount()
              ? html`
                  <span class="original-price">
                    ${this.formatPrice(
                      this.item.originalPrice!,
                      this.item.currency,
                    )}
                  </span>
                `
              : nothing}
          </div>

          <md-filled-button
            class="action"
            ?disabled=${!this.item.inStock}
            @click=${this.handleAddToCart}
          >
            <span slot="icon" class="material-symbols-outlined">
              ${this.item.inStock
                ? 'shopping_bag'
                : 'inventory_2'}
            </span>

            ${this.item.inStock ? 'Add to cart' : 'Unavailable'}
          </md-filled-button>
        </div>
      </article>
    `;
  }

  private handleRemove(): void {
    if (!this.item || this.removing) {
      return;
    }

    this.dispatchEvent(
      new CustomEvent<WishlistRemoveRequestedDetail>(
        'wishlist-remove-requested',
        {
          detail: {
            item: this.item,
          },
          bubbles: true,
          composed: true,
        },
      ),
    );
  }

  private handleAddToCart(): void {
    if (!this.item || !this.item.inStock) {
      return;
    }

    this.dispatchEvent(
      new CustomEvent<WishlistAddToCartRequestedDetail>(
        'wishlist-add-to-cart-requested',
        {
          detail: {
            item: this.item,
          },
          bubbles: true,
          composed: true,
        },
      ),
    );
  }

  private handleImageError(event: Event): void {
    const image = event.currentTarget;

    if (!(image instanceof HTMLImageElement)) {
      return;
    }

    image.onerror = null;
    image.src =
      'https://placehold.co/800x1000/FFF9F6/7B1E3A?text=ELAN';
  }

  private hasDiscount(): boolean {
    if (!this.item?.originalPrice) {
      return false;
    }

    return this.item.originalPrice > this.item.price;
  }

  private getDiscountPercentage(): number | null {
    if (!this.item?.originalPrice || !this.hasDiscount()) {
      return null;
    }

    return Math.round(
      ((this.item.originalPrice - this.item.price) /
        this.item.originalPrice) *
        100,
    );
  }

  private formatPrice(price: number, currency: string): string {
    try {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency,
        minimumFractionDigits: 2,
      }).format(price);
    } catch (error: unknown) {
      console.error('Failed to format wishlist price.', error);

      return `${currency} ${price.toFixed(2)}`;
    }
  }
}