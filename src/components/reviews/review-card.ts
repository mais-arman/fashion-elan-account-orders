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

import type {
  Review,
} from '../../models/review.model';

export interface ReviewRemoveRequestedDetail {
  review: Review;
}

@customElement('review-card')
export class ReviewCard extends LitElement {
  @property({
    attribute: false,
  })
  review: Review | null = null;

  static styles = css`
    :host {
      display: block;
      width: 100%;
    }

    * {
      box-sizing: border-box;
    }

    .card {
      position: relative;
      display: grid;
      grid-template-columns:
        112px
        minmax(0, 1fr)
        auto;
      gap: 20px;
      width: 100%;
      border: 1px solid
        var(
          --elan-color-divider,
          rgb(33 26 29 / 12%)
        );
      border-radius: 16px;
      background:
        var(
          --elan-color-surface,
          #ffffff
        );
      padding: 20px;
      box-shadow:
        0 2px 8px
        rgb(33 26 29 / 4%);
    }

    .image-container {
      width: 112px;
      height: 138px;
      overflow: hidden;
      border-radius: 12px;
      background:
        var(
          --elan-color-background,
          #fff9f6
        );
    }

    .image {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .content {
      min-width: 0;
    }

    .product-header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 16px;
    }

    .product-name {
      margin: 0;
      color:
        var(
          --elan-color-text,
          #211a1d
        );
      font-size: 1.05rem;
      font-weight: 700;
      line-height: 1.4;
    }

    .order-number {
      margin: 5px 0 0;
      color:
        var(
          --elan-color-text-muted,
          #6f6267
        );
      font-size: 0.82rem;
      line-height: 1.5;
    }

    .rating {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 2px;
      margin-top: 12px;
    }

    .star {
      color: #d8cfd2;
      font-family:
        Arial,
        sans-serif;
      font-size: 23px;
      line-height: 1;
    }

    .star.filled {
      color:
        var(
          --elan-color-secondary,
          #c8a27a
        );
    }

    .rating-number {
      margin-left: 8px;
      color:
        var(
          --elan-color-text-muted,
          #6f6267
        );
      font-size: 0.78rem;
      font-weight: 500;
    }

    .review-title {
      margin: 14px 0 0;
      color:
        var(
          --elan-color-text,
          #211a1d
        );
      font-size: 0.98rem;
      font-weight: 700;
      line-height: 1.5;
      overflow-wrap: anywhere;
    }

    .review-comment {
      margin: 8px 0 0;
      color:
        var(
          --elan-color-text-muted,
          #6f6267
        );
      font-size: 0.9rem;
      line-height: 1.7;
      overflow-wrap: anywhere;
      white-space: pre-wrap;
    }

    .review-footer {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 10px;
      margin-top: 18px;
    }

    .review-date {
      margin: 0;
      color:
        var(
          --elan-color-text-muted,
          #6f6267
        );
      font-size: 0.78rem;
      line-height: 1.5;
    }

    .published-badge {
      display: inline-flex;
      align-items: center;
      min-height: 26px;
      border-radius: 999px;
      background:
        rgb(
          42 112 72 / 9%
        );
      padding: 4px 10px;
      color: #25643e;
      font-size: 0.72rem;
      font-weight: 700;
    }

    .delete-button {
      display: grid;
      width: 42px;
      height: 42px;
      place-items: center;
      align-self: start;
      border: 0;
      border-radius: 50%;
      background: transparent;
      color:
        var(
          --elan-color-error,
          #ba1a1a
        );
      cursor: pointer;
      transition:
        background-color 160ms ease,
        transform 160ms ease;
    }

    .delete-button:hover {
      background:
        rgb(
          186 26 26 / 9%
        );
      transform: scale(1.04);
    }

    .delete-button:focus-visible {
      outline: 2px solid
        var(
          --elan-color-error,
          #ba1a1a
        );
      outline-offset: 2px;
    }

    .delete-icon {
      display: block;
      width: 22px;
      height: 22px;
      fill: currentColor;
    }

    @media (max-width: 680px) {
      .card {
        grid-template-columns:
          90px
          minmax(0, 1fr);
        gap: 14px;
        padding: 16px;
      }

      .image-container {
        width: 90px;
        height: 112px;
      }

      .delete-button {
        position: absolute;
        top: 12px;
        right: 12px;
        background:
          rgb(
            255 255 255 / 92%
          );
        box-shadow:
          0 2px 8px
          rgb(33 26 29 / 10%);
      }

      .content {
        padding-right: 40px;
      }
    }

    @media (max-width: 480px) {
      .card {
        grid-template-columns:
          72px
          minmax(0, 1fr);
        gap: 12px;
        padding: 14px;
      }

      .image-container {
        width: 72px;
        height: 92px;
      }

      .product-name {
        font-size: 0.95rem;
      }

      .star {
        font-size: 21px;
      }

      .review-title,
      .review-comment,
      .review-footer {
        grid-column: 1 / -1;
      }
    }

    @media (
      prefers-reduced-motion:
        reduce
    ) {
      .delete-button {
        transition: none;
      }

      .delete-button:hover {
        transform: none;
      }
    }
  `;

  render() {
    if (!this.review) {
      return nothing;
    }

    return html`
      <article class="card">
        <div class="image-container">
          <img
            class="image"
            src=${this.review.productImageUrl}
            alt=${this.review.productName}
            loading="lazy"
            @error=${this.handleImageError}
          />
        </div>

        <div class="content">
          <div class="product-header">
            <div>
              <h3 class="product-name">
                ${this.review.productName}
              </h3>

              <p class="order-number">
                Order ${this.review.orderNumber}
              </p>
            </div>
          </div>

          <div
            class="rating"
            aria-label=${`${this.review.rating} out of 5 stars`}
          >
            ${[1, 2, 3, 4, 5].map(
              (value) => html`
                <span
                  class="star ${
                    value <= this.review!.rating
                      ? 'filled'
                      : ''
                  }"
                  aria-hidden="true"
                >
                  ${value <= this.review!.rating
                    ? '★'
                    : '☆'}
                </span>
              `,
            )}

            <span class="rating-number">
              ${this.review.rating}.0 / 5
            </span>
          </div>

          <h4 class="review-title">
            ${this.review.title}
          </h4>

          <p class="review-comment">
            ${this.review.comment}
          </p>

          <div class="review-footer">
            <p class="review-date">
              Reviewed on
              ${this.formatDate(
                this.review.createdAt,
              )}
            </p>

            <span class="published-badge">
              Published
            </span>
          </div>
        </div>

        <button
          class="delete-button"
          type="button"
          aria-label=${`Delete review for ${this.review.productName}`}
          title="Delete review"
          @click=${this.requestRemoval}
        >
          <svg
            class="delete-icon"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              d="M9 3V4H4V6H5V20C5 21.1 5.9 22 7 22H17C18.1 22 19 21.1 19 20V6H20V4H15V3H9ZM7 6H17V20H7V6ZM9 8V18H11V8H9ZM13 8V18H15V8H13Z"
            ></path>
          </svg>
        </button>
      </article>
    `;
  }

  private requestRemoval(): void {
    if (!this.review) {
      return;
    }

    this.dispatchEvent(
      new CustomEvent<ReviewRemoveRequestedDetail>(
        'review-remove-requested',
        {
          detail: {
            review: this.review,
          },

          bubbles: true,
          composed: true,
        },
      ),
    );
  }

  private formatDate(
    value: string,
  ): string {
    const date =
      new Date(value);

    if (
      Number.isNaN(
        date.getTime(),
      )
    ) {
      return '';
    }

    return new Intl
      .DateTimeFormat(
        'en-US',
        {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        },
      )
      .format(date);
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
    'review-card': ReviewCard;
  }
}