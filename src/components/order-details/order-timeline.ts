import {
  LitElement,
  css,
  html,
} from 'lit';

import {
  customElement,
  property,
} from 'lit/decorators.js';

import '@material/web/icon/icon.js';

import type {
  OrderStatus,
} from '../../models/order.model';

type TimelineStep = {
  status: Exclude<
    OrderStatus,
    'cancelled' | 'refunded'
  >;
  label: string;
  description: string;
  icon: string;
};

const STEPS: TimelineStep[] = [
  {
    status: 'pending',
    label: 'Order placed',
    description:
      'Your order was received.',
    icon: 'receipt_long',
  },
  {
    status: 'processing',
    label: 'Processing',
    description:
      'Your items are being prepared.',
    icon: 'inventory_2',
  },
  {
    status: 'shipped',
    label: 'Shipped',
    description:
      'Your order is on the way.',
    icon: 'local_shipping',
  },
  {
    status: 'delivered',
    label: 'Delivered',
    description:
      'Your order has been delivered.',
    icon: 'check_circle',
  },
];

const STATUS_INDEX:
  Record<
    Exclude<
      OrderStatus,
      'cancelled' | 'refunded'
    >,
    number
  > = {
    pending: 0,
    processing: 1,
    shipped: 2,
    delivered: 3,
  };

@customElement('elan-order-timeline')
export class ElanOrderTimeline extends LitElement {
  @property({ type: String })
  status: OrderStatus = 'pending';

  static styles = css`
    :host {
      display: block;
    }

    .timeline {
      display: grid;
      grid-template-columns:
        repeat(4, minmax(0, 1fr));
      gap: 0;
    }

    .step {
      position: relative;
      min-width: 0;
      text-align: center;
    }

    .step::after {
      position: absolute;
      z-index: 0;
      top: 21px;
      left: 50%;
      width: 100%;
      height: 2px;
      background:
        rgb(111 98 103 / 18%);
      content: '';
    }

    .step:last-child::after {
      display: none;
    }

    .step.completed::after {
      background:
        var(
          --elan-color-primary,
          var(--color-primary, #7b1e3a)
        );
    }

    .icon-container {
      position: relative;
      z-index: 1;
      display: grid;
      width: 44px;
      height: 44px;
      margin-inline: auto;
      place-items: center;
      border: 2px solid
        rgb(111 98 103 / 20%);
      border-radius: 50%;
      background:
        var(
          --elan-color-surface,
          var(--color-surface, #ffffff)
        );
      color:
        var(
          --elan-color-text-muted,
          var(--color-text-muted, #6f6267)
        );
      box-sizing: border-box;
    }

    .step.active .icon-container,
    .step.completed .icon-container {
      border-color:
        var(
          --elan-color-primary,
          var(--color-primary, #7b1e3a)
        );
      background:
        var(
          --elan-color-primary,
          var(--color-primary, #7b1e3a)
        );
      color: #ffffff;
    }

    md-icon {
      font-size: 21px;
    }

    .label {
      margin: 12px 4px 0;
      color:
        var(
          --elan-color-text,
          var(--color-text, #211a1d)
        );
      font-size: 0.83rem;
      font-weight: 700;
      line-height: 1.4;
    }

    .description {
      margin: 4px 8px 0;
      color:
        var(
          --elan-color-text-muted,
          var(--color-text-muted, #6f6267)
        );
      font-size: 0.73rem;
      line-height: 1.45;
    }

    .exception {
      display: flex;
      align-items: flex-start;
      gap: 14px;
      padding: 16px;
      border-radius: 14px;
      background: rgb(186 26 26 / 8%);
      color:
        var(
          --elan-color-error,
          var(--color-error, #ba1a1a)
        );
    }

    .exception md-icon {
      flex-shrink: 0;
    }

    .exception h3 {
      margin: 0;
      font-size: 0.95rem;
      line-height: 1.4;
    }

    .exception p {
      margin: 5px 0 0;
      font-size: 0.82rem;
      line-height: 1.5;
    }

    @media (max-width: 650px) {
      .timeline {
        grid-template-columns:
          minmax(0, 1fr);
        gap: 16px;
      }

      .step {
        display: grid;
        grid-template-columns:
          44px minmax(0, 1fr);
        column-gap: 14px;
        text-align: start;
      }

      .step::after {
        top: 44px;
        left: 21px;
        width: 2px;
        height: calc(100% + 16px);
      }

      .icon-container {
        grid-row: 1 / 3;
        margin: 0;
      }

      .label {
        margin: 2px 0 0;
      }

      .description {
        margin: 3px 0 0;
      }
    }
  `;

  render() {
    if (
      this.status === 'cancelled' ||
      this.status === 'refunded'
    ) {
      const refunded =
        this.status === 'refunded';

      return html`
        <div
          class="exception"
          role="status"
        >
          <md-icon aria-hidden="true">
            ${refunded
              ? 'currency_exchange'
              : 'cancel'}
          </md-icon>

          <div>
            <h3>
              ${refunded
                ? 'Order refunded'
                : 'Order cancelled'}
            </h3>

            <p>
              ${refunded
                ? 'The payment for this order has been refunded.'
                : 'This order was cancelled and will not be delivered.'}
            </p>
          </div>
        </div>
      `;
    }

    const currentIndex =
      STATUS_INDEX[this.status];

    return html`
      <div
        class="timeline"
        aria-label="Order progress"
      >
        ${STEPS.map(
          (step, index) => {
            const completed =
              index < currentIndex;

            const active =
              index === currentIndex;

            return html`
              <div
                class=${`step${
                  completed
                    ? ' completed'
                    : ''
                }${
                  active
                    ? ' active'
                    : ''
                }`}
              >
                <div
                  class="icon-container"
                  aria-hidden="true"
                >
                  <md-icon>
                    ${completed
                      ? 'check'
                      : step.icon}
                  </md-icon>
                </div>

                <p class="label">
                  ${step.label}
                </p>

                <p class="description">
                  ${step.description}
                </p>
              </div>
            `;
          },
        )}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'elan-order-timeline':
      ElanOrderTimeline;
  }
}