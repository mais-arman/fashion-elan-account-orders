import {
  LitElement,
  css,
  html,
} from 'lit';

import {
  customElement,
  property,
} from 'lit/decorators.js';

import type {
  OrderProduct,
} from '../../models/order.model';

@customElement('elan-order-product-list')
export class ElanOrderProductList extends LitElement {
  @property({ attribute: false })
  products: OrderProduct[] = [];

  @property({ type: String })
  currency = 'USD';

  static styles = css`
    :host {
      display: block;
    }

    .product-list {
      display: flex;
      flex-direction: column;
    }

    .product-item {
      display: grid;
      grid-template-columns:
        88px minmax(0, 1fr) auto;
      align-items: center;
      gap: 18px;
      padding: 20px 0;
      border-bottom: 1px solid
        rgb(33 26 29 / 8%);
    }

    .product-item:first-child {
      padding-top: 0;
    }

    .product-item:last-child {
      padding-bottom: 0;
      border-bottom: 0;
    }

    .product-image {
      display: block;
      width: 88px;
      height: 112px;
      border-radius: 14px;
      background: #f4eeee;
      object-fit: cover;
    }

    .product-content {
      min-width: 0;
    }

    .product-name {
      margin: 0;
      color:
        var(
          --elan-color-text,
          var(--color-text, #211a1d)
        );
      font-size: 1rem;
      font-weight: 700;
      line-height: 1.4;
    }

    .product-options {
      display: flex;
      flex-wrap: wrap;
      gap: 8px 16px;
      margin-top: 9px;
      color:
        var(
          --elan-color-text-muted,
          var(--color-text-muted, #6f6267)
        );
      font-size: 0.83rem;
      line-height: 1.5;
    }

    .option {
      display: inline-flex;
      align-items: center;
      gap: 5px;
    }

    .option-label {
      font-weight: 600;
    }

    .quantity {
      margin: 10px 0 0;
      color:
        var(
          --elan-color-text-muted,
          var(--color-text-muted, #6f6267)
        );
      font-size: 0.82rem;
      line-height: 1.4;
    }

    .price-content {
      min-width: 105px;
      text-align: end;
    }

    .unit-price {
      margin: 0;
      color:
        var(
          --elan-color-text-muted,
          var(--color-text-muted, #6f6267)
        );
      font-size: 0.8rem;
      line-height: 1.4;
    }

    .total-price {
      margin: 6px 0 0;
      color:
        var(
          --elan-color-primary,
          var(--color-primary, #7b1e3a)
        );
      font-size: 1rem;
      font-weight: 750;
      line-height: 1.4;
    }

    @media (max-width: 580px) {
      .product-item {
        grid-template-columns:
          76px minmax(0, 1fr);
        align-items: start;
      }

      .product-image {
        width: 76px;
        height: 98px;
      }

      .price-content {
        grid-column: 2;
        min-width: 0;
        text-align: start;
      }
    }
  `;

  private formatMoney(
    value: number,
  ): string {
    return new Intl.NumberFormat(
      'en-US',
      {
        style: 'currency',
        currency: this.currency,
      },
    ).format(value);
  }

  render() {
    return html`
      <div class="product-list">
        ${this.products.map(
          (product) => {
            const productTotal =
              product.unitPrice *
              product.quantity;

            return html`
              <article class="product-item">
                <img
                  class="product-image"
                  src=${product.imageUrl}
                  alt=${product.name}
                  loading="lazy"
                />

                <div class="product-content">
                  <h3 class="product-name">
                    ${product.name}
                  </h3>

                  <div class="product-options">
                    <span class="option">
                      <span class="option-label">
                        Size:
                      </span>

                      ${product.size}
                    </span>

                    <span class="option">
                      <span class="option-label">
                        Color:
                      </span>

                      ${product.color}
                    </span>
                  </div>

                  <p class="quantity">
                    Quantity:
                    ${product.quantity}
                  </p>
                </div>

                <div class="price-content">
                  <p class="unit-price">
                    ${this.formatMoney(
                      product.unitPrice,
                    )}
                    each
                  </p>

                  <p class="total-price">
                    ${this.formatMoney(
                      productTotal,
                    )}
                  </p>
                </div>
              </article>
            `;
          },
        )}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'elan-order-product-list':
      ElanOrderProductList;
  }
}