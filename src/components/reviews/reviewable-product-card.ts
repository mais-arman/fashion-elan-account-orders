import {
  LitElement,
  css,
  html,
  nothing,
} from 'lit';

import {
  customElement,
  property,
} from 'lit/decorators.js';

import '@material/web/button/filled-button.js';

import type {
  ReviewableProduct,
} from '../../models/review.model';

export interface ReviewProductSelectedDetail {
  product: ReviewableProduct;
}

@customElement(
  'reviewable-product-card',
)
export class ReviewableProductCard
  extends LitElement
{
  @property({
    attribute: false,
  })
  product:
    ReviewableProduct | null =
      null;

  static styles = css`
    :host {
      display: block;
    }

    * {
      box-sizing: border-box;
    }

    .card {
      display: grid;
      grid-template-columns:
        92px
        minmax(0, 1fr)
        auto;
      align-items: center;
      gap: 16px;
      border: 1px solid
        var(
          --elan-color-divider,
          rgb(33 26 29 / 10%)
        );
      border-radius: 16px;
      background:
        var(
          --elan-color-surface,
          #ffffff
        );
      padding: 16px;
    }

    .image {
      display: block;
      width: 92px;
      height: 112px;
      border-radius: 12px;
      background: #fff9f6;
      object-fit: cover;
    }

    .content {
      min-width: 0;
    }

    .name {
      margin: 0;
      overflow: hidden;
      color:
        var(
          --elan-color-text,
          #211a1d
        );
      font-size: 1rem;
      font-weight: 700;
      line-height: 1.4;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .meta {
      margin: 6px 0 0;
      color:
        var(
          --elan-color-text-muted,
          #6f6267
        );
      font-size: 0.82rem;
      line-height: 1.5;
    }

    .action {
      --md-filled-button-container-color:
        var(
          --elan-color-primary,
          #7b1e3a
        );
      --md-filled-button-label-text-color:
        #ffffff;
      --md-filled-button-container-shape:
        12px;
      --md-filled-button-label-text-font:
        Roboto,
        sans-serif;
    }

    @media (
      max-width: 650px
    ) {
      .card {
        grid-template-columns:
          76px
          minmax(0, 1fr);
      }

      .image {
        width: 76px;
        height: 94px;
      }

      .action {
        grid-column: 1 / -1;
        width: 100%;
      }
    }
  `;

  render() {
    if (!this.product) {
      return nothing;
    }

    return html`
      <article class="card">
        <img
          class="image"
          src=${this.product
            .productImageUrl}
          alt=${this.product
            .productName}
          loading="lazy"
          @error=${
            this.handleImageError
          }
        />

        <div class="content">
          <h3 class="name">
            ${this.product
              .productName}
          </h3>

          <p class="meta">
            Order
            ${this.product
              .orderNumber}
          </p>

          <p class="meta">
            Size:
            ${this.product.size}
            · Color:
            ${this.product.color}
          </p>
        </div>

        <md-filled-button
          class="action"
          @click=${
            this.selectProduct
          }
        >
          Write review
        </md-filled-button>
      </article>
    `;
  }

  private selectProduct(): void {
    if (!this.product) {
      return;
    }

    this.dispatchEvent(
      new CustomEvent<
        ReviewProductSelectedDetail
      >(
        'review-product-selected',
        {
          detail: {
            product:
              this.product,
          },
          bubbles: true,
          composed: true,
        },
      ),
    );
  }

  private handleImageError(
    event: Event,
  ): void {
    const image =
      event.currentTarget;

    if (
      !(
        image instanceof
        HTMLImageElement
      )
    ) {
      return;
    }

    image.onerror = null;

    image.src =
      'https://placehold.co/800x1000/FFF9F6/7B1E3A?text=ELAN';
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'reviewable-product-card':
      ReviewableProductCard;
  }
}