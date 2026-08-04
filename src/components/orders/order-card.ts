import {
  LitElement,
  css,
  html,
} from 'lit';

import {
  customElement,
  property,
} from 'lit/decorators.js';

import '@material/web/button/text-button.js';
import '@material/web/icon/icon.js';

import type {
  Order,
  OrderStatus,
} from '../../models/order.model';

import '../shared/elan-status-chip';

type StatusPresentation = {
  label: string;
  tone:
    | 'neutral'
    | 'info'
    | 'success'
    | 'warning'
    | 'error';
  icon: string;
};

const STATUS_PRESENTATION:
  Record<OrderStatus, StatusPresentation> = {
    pending: {
      label: 'Pending',
      tone: 'neutral',
      icon: 'schedule',
    },
    processing: {
      label: 'Processing',
      tone: 'info',
      icon: 'sync',
    },
    shipped: {
      label: 'Shipped',
      tone: 'warning',
      icon: 'local_shipping',
    },
    delivered: {
      label: 'Delivered',
      tone: 'success',
      icon: 'check_circle',
    },
    cancelled: {
      label: 'Cancelled',
      tone: 'error',
      icon: 'cancel',
    },
    refunded: {
      label: 'Refunded',
      tone: 'neutral',
      icon: 'currency_exchange',
    },
  };

@customElement('elan-order-card')
export class ElanOrderCard extends LitElement {
  @property({ attribute: false })
  order: Order | null = null;

  static styles = css`
    :host {
      display: block;
    }

    .order-card {
      overflow: hidden;
      border: 1px solid
        rgb(33 26 29 / 10%);
      border-radius: 16px;
      background:
        var(
          --elan-color-surface,
          var(--color-surface, #ffffff)
        );
      transition:
        border-color 150ms ease,
        box-shadow 150ms ease;
    }

    .order-card:hover {
      border-color:
        rgb(123 30 58 / 28%);
      box-shadow:
        0 10px 26px rgb(33 26 29 / 8%);
    }

    .card-header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 20px;
      padding: 20px 22px;
      border-bottom: 1px solid
        rgb(33 26 29 / 8%);
      background:
        rgb(255 249 246 / 65%);
    }

    .order-number-label {
      margin: 0;
      color:
        var(
          --elan-color-text-muted,
          var(--color-text-muted, #6f6267)
        );
      font-size: 0.74rem;
      font-weight: 600;
      line-height: 1.4;
      letter-spacing: 0.06em;
      text-transform: uppercase;
    }

    .order-number {
      margin: 5px 0 0;
      color:
        var(
          --elan-color-text,
          var(--color-text, #211a1d)
        );
      font-size: 1.1rem;
      font-weight: 700;
      line-height: 1.35;
    }

    .order-date {
      margin: 5px 0 0;
      color:
        var(
          --elan-color-text-muted,
          var(--color-text-muted, #6f6267)
        );
      font-size: 0.82rem;
      line-height: 1.4;
    }

    .card-content {
      display: grid;
      grid-template-columns:
        minmax(0, 1fr) auto;
      align-items: center;
      gap: 24px;
      padding: 22px;
    }

    .products {
      display: flex;
      min-width: 0;
      gap: 14px;
    }

    .product-images {
      display: flex;
      flex-shrink: 0;
    }

    .product-image {
      width: 64px;
      height: 78px;
      margin-inline-start: -14px;
      border: 3px solid
        var(
          --elan-color-surface,
          var(--color-surface, #ffffff)
        );
      border-radius: 12px;
      background: #f4eeee;
      object-fit: cover;
      box-sizing: border-box;
    }

    .product-image:first-child {
      margin-inline-start: 0;
    }

    .product-copy {
      min-width: 0;
      align-self: center;
    }

    .product-name {
      overflow: hidden;
      margin: 0;
      color:
        var(
          --elan-color-text,
          var(--color-text, #211a1d)
        );
      font-size: 0.95rem;
      font-weight: 650;
      line-height: 1.4;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .product-count {
      margin: 6px 0 0;
      color:
        var(
          --elan-color-text-muted,
          var(--color-text-muted, #6f6267)
        );
      font-size: 0.82rem;
      line-height: 1.45;
    }

    .order-summary {
      min-width: 165px;
      text-align: end;
    }

    .total-label {
      margin: 0;
      color:
        var(
          --elan-color-text-muted,
          var(--color-text-muted, #6f6267)
        );
      font-size: 0.75rem;
      font-weight: 600;
      line-height: 1.4;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .total-value {
      margin: 5px 0 0;
      color:
        var(
          --elan-color-primary,
          var(--color-primary, #7b1e3a)
        );
      font-size: 1.25rem;
      font-weight: 750;
      line-height: 1.3;
    }

    .delivery {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: 6px;
      margin: 8px 0 0;
      color:
        var(
          --elan-color-text-muted,
          var(--color-text-muted, #6f6267)
        );
      font-size: 0.76rem;
      line-height: 1.4;
    }

    .delivery md-icon {
      font-size: 17px;
    }

    md-text-button {
      margin-top: 12px;
      --md-sys-color-primary:
        var(
          --elan-color-primary,
          var(--color-primary, #7b1e3a)
        );
    }

    @media (max-width: 650px) {
      .card-header {
        flex-direction: column;
      }

      .card-content {
        grid-template-columns:
          minmax(0, 1fr);
      }

      .order-summary {
        min-width: 0;
        padding-top: 18px;
        border-top: 1px solid
          rgb(33 26 29 / 8%);
        text-align: start;
      }

      .delivery {
        justify-content: flex-start;
      }
    }

    @media (max-width: 420px) {
      .products {
        align-items: flex-start;
        flex-direction: column;
      }
    }

    @media (
      prefers-reduced-motion: reduce
    ) {
      .order-card {
        transition: none;
      }
    }
  `;

  private formatMoney(
    amount: number,
    currency: string,
  ): string {
    return new Intl.NumberFormat(
      'en-US',
      {
        style: 'currency',
        currency,
      },
    ).format(amount);
  }

  private formatDate(
    value: string,
  ): string {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return value;
    }

    return new Intl.DateTimeFormat(
      'en-US',
      {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      },
    ).format(date);
  }

  private openOrderDetails(): void {
    if (!this.order) {
      return;
    }

    this.dispatchEvent(
      new CustomEvent(
        'elan:navigate',
        {
          detail: {
            path:
              `/orders/${encodeURIComponent(
                this.order.id,
              )}`,
            replace: false,
          },
          bubbles: true,
          composed: true,
          cancelable: true,
        },
      ),
    );
  }

  render() {
    if (!this.order) {
      return html``;
    }

    const order = this.order;

    const status =
      STATUS_PRESENTATION[
        order.status
      ];

    const visibleProducts =
      order.products.slice(0, 3);

    const firstProduct =
      order.products[0];

    return html`
      <article
        class="order-card"
        aria-label=${`Order ${order.orderNumber}`}
      >
        <header class="card-header">
          <div>
            <p class="order-number-label">
              Order number
            </p>

            <h3 class="order-number">
              ${order.orderNumber}
            </h3>

            <p class="order-date">
              Placed on
              ${this.formatDate(
                order.createdAt,
              )}
            </p>
          </div>

          <elan-status-chip
            .label=${status.label}
            .tone=${status.tone}
            .icon=${status.icon}
          ></elan-status-chip>
        </header>

        <div class="card-content">
          <div class="products">
            <div
              class="product-images"
              aria-hidden="true"
            >
              ${visibleProducts.map(
                (product) => html`
                  <img
                    class="product-image"
                    src=${product.imageUrl}
                    alt=""
                    loading="lazy"
                  />
                `,
              )}
            </div>

            <div class="product-copy">
              <p class="product-name">
                ${firstProduct?.name ??
                'Order products'}
              </p>

              <p class="product-count">
                ${order.products.length}
                ${order.products.length === 1
                  ? 'item'
                  : 'items'}

                ${order.products.length > 1
                  ? ` · ${
                      order.products.length -
                      1
                    } more`
                  : ''}
              </p>
            </div>
          </div>

          <div class="order-summary">
            <p class="total-label">
              Order total
            </p>

            <p class="total-value">
              ${this.formatMoney(
                order.pricing.total,
                order.pricing.currency,
              )}
            </p>

            ${order.status !==
              'cancelled'
              ? html`
                  <p class="delivery">
                    <md-icon
                      aria-hidden="true"
                    >
                      event
                    </md-icon>

                    <span>
                      ${
                        order.status ===
                        'delivered'
                          ? 'Delivered'
                          : 'Expected'
                      }
                      ${this.formatDate(
                        order
                          .estimatedDeliveryDate,
                      )}
                    </span>
                  </p>
                `
              : html`
                  <p class="delivery">
                    <md-icon
                      aria-hidden="true"
                    >
                      undo
                    </md-icon>

                    <span>
                      Order cancelled
                    </span>
                  </p>
                `}

            <md-text-button
              @click=${this.openOrderDetails}
            >
              View details

              <md-icon slot="icon">
                arrow_forward
              </md-icon>
            </md-text-button>
          </div>
        </div>
      </article>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'elan-order-card':
      ElanOrderCard;
  }
}