import {
  LitElement,
  css,
  html,
  nothing,
} from 'lit';

import {
  customElement,
  state,
} from 'lit/decorators.js';

import '../components/account/account-layout';
import '../components/orders/order-filters';
import '../components/orders/order-list';
import '../components/shared/elan-loading-state';
import '../components/shared/elan-page-container';
import '../components/shared/elan-section-header';
import '../components/shared/elan-surface-card';

import type {
  Order,
  OrderFilterStatus,
  OrderInput,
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

type OrderSearchChangedDetail = {
  value: string;
};

type OrderFilterChangedDetail = {
  status: OrderFilterStatus;
};

type OrderCompletedDetail = {
  order: Order | OrderInput;
};

@customElement('elan-orders-page')
export class ElanOrdersPage extends LitElement {
  @state()
  private orders: Order[] = [];

  @state()
  private profile: CustomerProfile | null =
    null;

  @state()
  private selectedStatus:
    OrderFilterStatus = 'all';

  @state()
  private searchValue = '';

  @state()
  private isLoading = true;

  @state()
  private errorMessage = '';

  @state()
  private successMessage = '';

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

    .filters-card {
      display: flex;
      flex-direction: column;
      gap: 22px;
    }

    .results-summary {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      color:
        var(
          --elan-color-text-muted,
          var(--color-text-muted, #6f6267)
        );
      font-size: 0.84rem;
      line-height: 1.5;
    }

    .results-count {
      margin: 0;
    }

    .active-filter {
      margin: 0;
      font-weight: 600;
      text-transform: capitalize;
    }

    .message {
      padding: 14px 16px;
      border-radius: 12px;
      font-size: 0.9rem;
      line-height: 1.5;
    }

    .message.error {
      background:
        rgb(186 26 26 / 9%);
      color:
        var(
          --elan-color-error,
          var(--color-error, #ba1a1a)
        );
    }

    .message.success {
      background:
        rgb(42 112 72 / 10%);
      color: #25643e;
    }

    @media (max-width: 600px) {
      .results-summary {
        align-items: flex-start;
        flex-direction: column;
        gap: 4px;
      }
    }
  `;

  connectedCallback(): void {
    super.connectedCallback();

    this.loadPageData();

    window.addEventListener(
      'elan:order-completed',
      this.handleOrderCompleted as EventListener,
    );
  }

  disconnectedCallback(): void {
    window.removeEventListener(
      'elan:order-completed',
      this.handleOrderCompleted as EventListener,
    );

    super.disconnectedCallback();
  }

  private loadPageData(): void {
    this.isLoading = true;
    this.errorMessage = '';

    try {
      this.profile =
        profileService.getProfile();

      this.orders =
        orderService.getOrders();
    } catch (error: unknown) {
      if (
        error instanceof OrderError ||
        error instanceof ProfileError
      ) {
        this.errorMessage =
          error.message;
      } else {
        this.errorMessage =
          'Unable to load your orders.';
      }
    } finally {
      this.isLoading = false;
    }
  }

  private get filteredOrders(): Order[] {
    const normalizedSearch =
      this.searchValue
        .trim()
        .toLowerCase();

    return this.orders.filter(
      (order) => {
        const matchesStatus =
          this.selectedStatus ===
            'all' ||
          order.status ===
            this.selectedStatus;

        const matchesSearch =
          !normalizedSearch ||
          order.orderNumber
            .toLowerCase()
            .includes(
              normalizedSearch,
            ) ||
          order.products.some(
            (product) =>
              product.name
                .toLowerCase()
                .includes(
                  normalizedSearch,
                ),
          );

        return (
          matchesStatus &&
          matchesSearch
        );
      },
    );
  }

  private get hasActiveFilters(): boolean {
    return (
      this.selectedStatus !== 'all' ||
      Boolean(
        this.searchValue.trim(),
      )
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
        .trim() ||
      'ELAN Customer'
    );
  }

  private get currentPath(): string {
    return window.location.pathname;
  }

  private get accountBasePath(): string {
    return this.currentPath.startsWith(
      '/account',
    )
      ? '/account'
      : '';
  }

  private handleSearchChanged(
    event: CustomEvent<
      OrderSearchChangedDetail
    >,
  ): void {
    event.stopPropagation();

    this.searchValue =
      event.detail.value;
  }

  private handleFilterChanged(
    event: CustomEvent<
      OrderFilterChangedDetail
    >,
  ): void {
    event.stopPropagation();

    this.selectedStatus =
      event.detail.status;
  }

  private clearFilters(): void {
    this.searchValue = '';
    this.selectedStatus = 'all';
  }

  private handleOrderCompleted = (
    event: Event,
  ): void => {
    const customEvent =
      event as CustomEvent<
        OrderCompletedDetail
      >;

    if (!customEvent.detail?.order) {
      return;
    }

    try {
      const newOrder =
        orderService.addOrder(
          customEvent.detail.order,
        );

      this.orders =
        orderService.getOrders();

      this.successMessage =
        `Order ${newOrder.orderNumber} was added successfully.`;

      this.errorMessage = '';
      this.selectedStatus = 'all';
      this.searchValue = '';

      this.dispatchEvent(
        new CustomEvent(
          'elan:order-history-updated',
          {
            detail: {
              orders: this.orders,
              order: newOrder,
            },
            bubbles: true,
            composed: true,
          },
        ),
      );
    } catch (error: unknown) {
      this.errorMessage =
        error instanceof OrderError
          ? error.message
          : 'Unable to add the completed order.';
    }
  };

  render() {
    if (this.isLoading) {
      return html`
        <elan-page-container size="wide">
          <elan-loading-state
            label="Loading your orders..."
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
          .userEmail=${
            this.profile?.email ?? ''
          }
          .avatarUrl=${
            this.profile?.avatarUrl ?? ''
          }
        >
          <div class="page-content">
            ${this.errorMessage
              ? html`
                  <div
                    class="message error"
                    role="alert"
                  >
                    ${this.errorMessage}
                  </div>
                `
              : nothing}

            ${this.successMessage
              ? html`
                  <div
                    class="message success"
                    role="status"
                    aria-live="polite"
                  >
                    ${this.successMessage}
                  </div>
                `
              : nothing}

            <elan-surface-card
              padding="large"
              ariaLabel="Order history"
            >
              <div class="filters-card">
                <elan-section-header
                  heading="Order history"
                  description="Track your purchases and review previous ELAN orders."
                  eyebrow="Your purchases"
                  .headingLevel=${1}
                ></elan-section-header>

                <elan-order-filters
                  .searchValue=${
                    this.searchValue
                  }
                  .selectedStatus=${
                    this.selectedStatus
                  }
                  @elan:order-search-changed=${
                    this
                      .handleSearchChanged
                  }
                  @elan:order-filter-changed=${
                    this
                      .handleFilterChanged
                  }
                ></elan-order-filters>

                <div class="results-summary">
                  <p class="results-count">
                    Showing
                    ${this.filteredOrders
                      .length}
                    of
                    ${this.orders.length}
                    orders
                  </p>

                  ${this.selectedStatus !==
                  'all'
                    ? html`
                        <p
                          class="active-filter"
                        >
                          Status:
                          ${this
                            .selectedStatus}
                        </p>
                      `
                    : nothing}
                </div>
              </div>
            </elan-surface-card>

            <elan-order-list
              .orders=${
                this.filteredOrders
              }
              .hasActiveFilters=${
                this.hasActiveFilters
              }
              @elan:order-filters-cleared=${
                this.clearFilters
              }
            ></elan-order-list>
          </div>
        </elan-account-layout>
      </elan-page-container>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'elan-orders-page':
      ElanOrdersPage;
  }
}