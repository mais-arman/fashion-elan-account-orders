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

import '@material/web/button/filled-button.js';
import '@material/web/button/text-button.js';
import '@material/web/icon/icon.js';

import '../components/account/account-layout';
import '../components/order-details/order-price-summary';
import '../components/order-details/order-product-list';
import '../components/order-details/order-timeline';
import '../components/shared/elan-empty-state';
import '../components/shared/elan-loading-state';
import '../components/shared/elan-page-container';
import '../components/shared/elan-section-header';
import '../components/shared/elan-status-chip';
import '../components/shared/elan-surface-card';

import {
  getOrderIdFromPath,
} from '../app/app-router';

import type {
  Order,
  OrderStatus,
  PaymentStatus,
} from '../models/order.model';

import type {
  CustomerProfile,
} from '../models/profile.model';

import {
  OrderError,
  orderService,
} from '../services/order.service';

import {
  ProfileError,
  profileService,
} from '../services/profile.service';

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

const ORDER_STATUS:
  Record<OrderStatus, StatusPresentation> = {
    pending: {
      label: 'Pending',
      tone: 'neutral',
      icon: 'schedule',
    },
    processing: {
      label: 'Processing',
      tone: 'info',
      icon: 'inventory_2',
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

const PAYMENT_STATUS:
  Record<PaymentStatus, StatusPresentation> = {
    pending: {
      label: 'Payment pending',
      tone: 'warning',
      icon: 'schedule',
    },
    paid: {
      label: 'Paid',
      tone: 'success',
      icon: 'verified',
    },
    failed: {
      label: 'Payment failed',
      tone: 'error',
      icon: 'error',
    },
    refunded: {
      label: 'Refunded',
      tone: 'neutral',
      icon: 'currency_exchange',
    },
  };

@customElement('elan-order-details-page')
export class ElanOrderDetailsPage extends LitElement {
  @property({
    type: String,
  })
  route = '';

  @state()
  private order: Order | null = null;

  @state()
  private profile:
    CustomerProfile | null = null;

  @state()
  private isLoading = true;

  @state()
  private errorMessage = '';

  static styles = css`
    :host {
      display: block;
      min-height: 100%;
      background:
        var(
          --elan-color-background,
          var(--color-background, #fff9f6)
        );
      color:
        var(
          --elan-color-text,
          var(--color-text, #211a1d)
        );
      box-sizing: border-box;
    }

    .page-content {
      display: flex;
      flex-direction: column;
      gap: 24px;
    }

    .back-button {
      align-self: flex-start;
      --md-sys-color-primary:
        var(
          --elan-color-primary,
          var(--color-primary, #7b1e3a)
        );
    }

    .header-actions {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 10px;
    }

    .order-meta {
      display: flex;
      flex-wrap: wrap;
      gap: 12px 28px;
      margin-top: 20px;
      padding-top: 20px;
      border-top: 1px solid
        rgb(33 26 29 / 8%);
    }

    .meta-item {
      min-width: 150px;
    }

    .meta-label {
      margin: 0;
      color:
        var(
          --elan-color-text-muted,
          var(--color-text-muted, #6f6267)
        );
      font-size: 0.74rem;
      font-weight: 650;
      line-height: 1.4;
      letter-spacing: 0.05em;
      text-transform: uppercase;
    }

    .meta-value {
      margin: 5px 0 0;
      color:
        var(
          --elan-color-text,
          var(--color-text, #211a1d)
        );
      font-size: 0.9rem;
      font-weight: 600;
      line-height: 1.5;
    }

    .section-title {
      margin: 0 0 22px;
      color:
        var(
          --elan-color-text,
          var(--color-text, #211a1d)
        );
      font-size: 1.15rem;
      font-weight: 700;
      line-height: 1.4;
    }

    .details-grid {
      display: grid;
      grid-template-columns:
        minmax(0, 1.5fr)
        minmax(280px, 0.75fr);
      align-items: start;
      gap: 24px;
    }

    .side-column {
      display: flex;
      flex-direction: column;
      gap: 24px;
    }

    .address-name {
      margin: 0;
      color:
        var(
          --elan-color-text,
          var(--color-text, #211a1d)
        );
      font-size: 0.95rem;
      font-weight: 700;
      line-height: 1.45;
    }

    .address-lines,
    .address-phone {
      margin: 7px 0 0;
      color:
        var(
          --elan-color-text-muted,
          var(--color-text-muted, #6f6267)
        );
      font-size: 0.86rem;
      line-height: 1.65;
    }

    .address-phone {
      display: flex;
      align-items: center;
      gap: 7px;
    }

    .address-phone md-icon {
      font-size: 18px;
      color:
        var(
          --elan-color-primary,
          var(--color-primary, #7b1e3a)
        );
    }

    .error-message {
      padding: 14px 16px;
      border-radius: 12px;
      background:
        rgb(186 26 26 / 9%);
      color:
        var(
          --elan-color-error,
          var(--color-error, #ba1a1a)
        );
      font-size: 0.9rem;
      line-height: 1.5;
    }

    @media (max-width: 900px) {
      .details-grid {
        grid-template-columns:
          minmax(0, 1fr);
      }
    }

    @media (max-width: 600px) {
      .order-meta {
        flex-direction: column;
        gap: 16px;
      }
    }
  `;

  connectedCallback(): void {
    super.connectedCallback();
    this.loadPageData();
  }

  protected willUpdate(
    changedProperties: Map<
      PropertyKey,
      unknown
    >,
  ): void {
    if (
      changedProperties.has('route') &&
      changedProperties.get('route') !==
        undefined
    ) {
      this.loadPageData();
    }
  }

  private loadPageData(): void {
    this.isLoading = true;
    this.errorMessage = '';

    try {
      this.profile =
        profileService.getProfile();

      const orderId =
        getOrderIdFromPath(
          this.currentPath,
        );

      if (!orderId) {
        this.order = null;
        this.errorMessage =
          'The order identifier is missing.';

        return;
      }

      this.order =
        orderService.getOrderById(
          orderId,
        );

      if (!this.order) {
        this.errorMessage =
          'The requested order could not be found.';
      }
    } catch (error: unknown) {
      if (
        error instanceof OrderError ||
        error instanceof ProfileError
      ) {
        this.errorMessage =
          error.message;
      } else {
        this.errorMessage =
          'Unable to load the order details.';
      }
    } finally {
      this.isLoading = false;
    }
  }

  private get currentPath(): string {
    const providedRoute =
      this.route.trim();

    if (providedRoute) {
      return providedRoute;
    }

    return window.location.pathname;
  }

  private get accountBasePath(): string {
    return this.currentPath.startsWith(
      '/account',
    )
      ? '/account'
      : '';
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
        .trim() ||
      'ELAN Customer'
    );
  }

  private navigate(
    path: string,
  ): void {
    this.dispatchEvent(
      new CustomEvent(
        'elan:navigate',
        {
          detail: {
            path:
              `${this.accountBasePath}${path}`,
            replace: false,
            source: 'elan-account',
          },
          bubbles: true,
          composed: true,
          cancelable: true,
        },
      ),
    );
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
        month: 'long',
        day: 'numeric',
      },
    ).format(date);
  }

  private renderNotFound() {
    return html`
      <elan-surface-card
        padding="large"
        ariaLabel="Order not found"
      >
        <elan-empty-state
          icon="receipt_long"
          heading="Order not found"
          description=${
            this.errorMessage ||
            'The requested order does not exist.'
          }
        >
          <md-filled-button
            slot="actions"
            @click=${() =>
              this.navigate('/orders')}
          >
            <md-icon slot="icon">
              arrow_back
            </md-icon>

            Return to orders
          </md-filled-button>
        </elan-empty-state>
      </elan-surface-card>
    `;
  }

  render() {
    if (this.isLoading) {
      return html`
        <elan-page-container size="wide">
          <elan-loading-state
            label="Loading order details..."
          ></elan-loading-state>
        </elan-page-container>
      `;
    }

    const order = this.order;

    const statusPresentation =
      order
        ? ORDER_STATUS[order.status]
        : null;

    const paymentPresentation =
      order
        ? PAYMENT_STATUS[
            order.paymentStatus
          ]
        : null;

    return html`
      <elan-page-container size="wide">
        <elan-account-layout
          .currentPath=${this.currentPath}
          .basePath=${this.accountBasePath}
          .userName=${this.displayName}
          .userEmail=${
            this.profile?.email ?? ''
          }
          .avatarUrl=${
            this.profile?.avatarUrl ?? ''
          }
        >
          <div class="page-content">
            <md-text-button
              class="back-button"
              @click=${() =>
                this.navigate('/orders')}
            >
              <md-icon slot="icon">
                arrow_back
              </md-icon>

              Back to orders
            </md-text-button>

            ${!order
              ? this.renderNotFound()
              : html`
                  ${this.errorMessage
                    ? html`
                        <div
                          class="error-message"
                          role="alert"
                        >
                          ${this.errorMessage}
                        </div>
                      `
                    : nothing}

                  <elan-surface-card
                    padding="large"
                    ariaLabel="Order overview"
                  >
                    <elan-section-header
                      heading=${`Order ${order.orderNumber}`}
                      description="Review the status and details of your purchase."
                      eyebrow="Order details"
                      .headingLevel=${1}
                    >
                      <div
                        slot="actions"
                        class="header-actions"
                      >
                        <elan-status-chip
                          .label=${
                            statusPresentation
                              ?.label ?? ''
                          }
                          .tone=${
                            statusPresentation
                              ?.tone ??
                            'neutral'
                          }
                          .icon=${
                            statusPresentation
                              ?.icon ?? ''
                          }
                        ></elan-status-chip>

                        <elan-status-chip
                          .label=${
                            paymentPresentation
                              ?.label ?? ''
                          }
                          .tone=${
                            paymentPresentation
                              ?.tone ??
                            'neutral'
                          }
                          .icon=${
                            paymentPresentation
                              ?.icon ?? ''
                          }
                        ></elan-status-chip>
                      </div>
                    </elan-section-header>

                    <div class="order-meta">
                      <div class="meta-item">
                        <p class="meta-label">
                          Order date
                        </p>

                        <p class="meta-value">
                          ${this.formatDate(
                            order.createdAt,
                          )}
                        </p>
                      </div>

                      <div class="meta-item">
                        <p class="meta-label">
                          Items
                        </p>

                        <p class="meta-value">
                          ${order.products
                            .reduce(
                              (
                                total,
                                product,
                              ) =>
                                total +
                                product.quantity,
                              0,
                            )}
                        </p>
                      </div>

                      <div class="meta-item">
                        <p class="meta-label">
                          Estimated delivery
                        </p>

                        <p class="meta-value">
                          ${order.status ===
                          'cancelled'
                            ? 'Not applicable'
                            : this.formatDate(
                                order
                                  .estimatedDeliveryDate,
                              )}
                        </p>
                      </div>
                    </div>
                  </elan-surface-card>

                  <elan-surface-card
                    padding="large"
                    ariaLabel="Order progress"
                  >
                    <h2 class="section-title">
                      Order progress
                    </h2>

                    <elan-order-timeline
                      .status=${order.status}
                    ></elan-order-timeline>
                  </elan-surface-card>

                  <div class="details-grid">
                    <elan-surface-card
                      padding="large"
                      ariaLabel="Order products"
                    >
                      <h2 class="section-title">
                        Products
                      </h2>

                      <elan-order-product-list
                        .products=${
                          order.products
                        }
                        .currency=${
                          order.pricing
                            .currency
                        }
                      ></elan-order-product-list>
                    </elan-surface-card>

                    <div class="side-column">
                      <elan-surface-card
                        padding="large"
                        ariaLabel="Shipping address"
                      >
                        <h2 class="section-title">
                          Shipping address
                        </h2>

                        <p class="address-name">
                          ${
                            order
                              .shippingAddress
                              .recipientName
                          }
                        </p>

                        <p class="address-lines">
                          ${
                            order
                              .shippingAddress
                              .street
                          }

                          ${
                            order
                              .shippingAddress
                              .building
                              ? html`
                                  <br />

                                  ${
                                    order
                                      .shippingAddress
                                      .building
                                  }
                                `
                              : nothing
                          }

                          <br />

                          ${
                            order
                              .shippingAddress
                              .city
                          },
                          ${
                            order
                              .shippingAddress
                              .country
                          }

                          ${
                            order
                              .shippingAddress
                              .postalCode
                              ? ` ${
                                  order
                                    .shippingAddress
                                    .postalCode
                                }`
                              : ''
                          }
                        </p>

                        ${order
                          .shippingAddress
                          .phone
                          ? html`
                              <p
                                class="address-phone"
                              >
                                <md-icon
                                  aria-hidden="true"
                                >
                                  call
                                </md-icon>

                                ${
                                  order
                                    .shippingAddress
                                    .phone
                                }
                              </p>
                            `
                          : nothing}
                      </elan-surface-card>

                      <elan-surface-card
                        padding="large"
                        ariaLabel="Price summary"
                      >
                        <h2 class="section-title">
                          Price summary
                        </h2>

                        <elan-order-price-summary
                          .pricing=${
                            order.pricing
                          }
                        ></elan-order-price-summary>
                      </elan-surface-card>
                    </div>
                  </div>
                `}
          </div>
        </elan-account-layout>
      </elan-page-container>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'elan-order-details-page':
      ElanOrderDetailsPage;
  }
}