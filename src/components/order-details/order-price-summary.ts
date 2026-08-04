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
  OrderPriceSummary,
} from '../../models/order.model';

@customElement('elan-order-price-summary')
export class ElanOrderPriceSummary extends LitElement {
  @property({ attribute: false })
  pricing: OrderPriceSummary | null = null;

  static styles = css`
    :host {
      display: block;
    }

    .price-summary {
      display: flex;
      flex-direction: column;
      gap: 14px;
    }

    .price-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 20px;
      color:
        var(
          --elan-color-text-muted,
          var(--color-text-muted, #6f6267)
        );
      font-size: 0.9rem;
      line-height: 1.5;
    }

    .price-row p {
      margin: 0;
    }

    .discount {
      color: #25643e;
    }

    .total {
      margin-top: 4px;
      padding-top: 18px;
      border-top: 1px solid
        rgb(33 26 29 / 10%);
      color:
        var(
          --elan-color-text,
          var(--color-text, #211a1d)
        );
      font-size: 1.05rem;
      font-weight: 700;
    }

    .total-value {
      color:
        var(
          --elan-color-primary,
          var(--color-primary, #7b1e3a)
        );
      font-size: 1.25rem;
    }
  `;

  private formatMoney(
    amount: number,
  ): string {
    const currency =
      this.pricing?.currency || 'USD';

    return new Intl.NumberFormat(
      'en-US',
      {
        style: 'currency',
        currency,
      },
    ).format(amount);
  }

  render() {
    if (!this.pricing) {
      return html``;
    }

    const pricing = this.pricing;

    return html`
      <section
        class="price-summary"
        aria-label="Order price summary"
      >
        <div class="price-row">
          <p>Subtotal</p>

          <p>
            ${this.formatMoney(
              pricing.subtotal,
            )}
          </p>
        </div>

        <div class="price-row">
          <p>Shipping</p>

          <p>
            ${pricing.shipping === 0
              ? 'Free'
              : this.formatMoney(
                  pricing.shipping,
                )}
          </p>
        </div>

        ${pricing.discount > 0
          ? html`
              <div
                class="price-row discount"
              >
                <p>Discount</p>

                <p>
                  −${this.formatMoney(
                    pricing.discount,
                  )}
                </p>
              </div>
            `
          : ''}

        ${pricing.tax > 0
          ? html`
              <div class="price-row">
                <p>Tax</p>

                <p>
                  ${this.formatMoney(
                    pricing.tax,
                  )}
                </p>
              </div>
            `
          : ''}

        <div class="price-row total">
          <p>Total</p>

          <p class="total-value">
            ${this.formatMoney(
              pricing.total,
            )}
          </p>
        </div>
      </section>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'elan-order-price-summary':
      ElanOrderPriceSummary;
  }
}