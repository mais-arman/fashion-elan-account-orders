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
import '@material/web/textfield/outlined-text-field.js';

import type {
  OrderFilterStatus,
} from '../../models/order.model';

type MaterialValueField = HTMLElement & {
  value: string;
};

type FilterOption = {
  value: OrderFilterStatus;
  label: string;
};

const FILTER_OPTIONS: FilterOption[] = [
  {
    value: 'all',
    label: 'All',
  },
  {
    value: 'pending',
    label: 'Pending',
  },
  {
    value: 'processing',
    label: 'Processing',
  },
  {
    value: 'shipped',
    label: 'Shipped',
  },
  {
    value: 'delivered',
    label: 'Delivered',
  },
  {
    value: 'cancelled',
    label: 'Cancelled',
  },
];

@customElement('elan-order-filters')
export class ElanOrderFilters extends LitElement {
  @property({ type: String })
  searchValue = '';

  @property({ type: String })
  selectedStatus: OrderFilterStatus =
    'all';

  static styles = css`
    :host {
      display: block;
    }

    .filters {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 20px;
    }

    .status-filters {
      display: flex;
      overflow-x: auto;
      gap: 8px;
      padding: 2px;
      scrollbar-width: thin;
    }

    .filter-button {
      flex: 0 0 auto;
      min-height: 40px;
      padding: 8px 15px;
      border: 1px solid
        rgb(33 26 29 / 10%);
      border-radius: 999px;
      background: transparent;
      color:
        var(
          --elan-color-text-muted,
          var(--color-text-muted, #6f6267)
        );
      font: inherit;
      font-size: 0.86rem;
      font-weight: 600;
      cursor: pointer;
      transition:
        background-color 150ms ease,
        border-color 150ms ease,
        color 150ms ease;
    }

    .filter-button:hover {
      border-color:
        rgb(123 30 58 / 30%);
      background:
        rgb(123 30 58 / 5%);
      color:
        var(
          --elan-color-primary,
          var(--color-primary, #7b1e3a)
        );
    }

    .filter-button.active {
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

    .filter-button:focus-visible {
      outline: 3px solid
        rgb(123 30 58 / 22%);
      outline-offset: 2px;
    }

    md-outlined-text-field {
      flex: 0 0 290px;
      width: 290px;
      --md-outlined-text-field-container-shape:
        12px;
      --md-sys-color-primary:
        var(
          --elan-color-primary,
          var(--color-primary, #7b1e3a)
        );
    }

    @media (max-width: 850px) {
      .filters {
        align-items: stretch;
        flex-direction: column;
      }

      md-outlined-text-field {
        flex-basis: auto;
        width: 100%;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .filter-button {
        transition: none;
      }
    }
  `;

  private handleSearch(
    event: Event,
  ): void {
    const field =
      event.currentTarget as
        | MaterialValueField
        | null;

    const value =
      field?.value ?? '';

    this.searchValue = value;

    this.dispatchEvent(
      new CustomEvent(
        'elan:order-search-changed',
        {
          detail: {
            value,
          },
          bubbles: true,
          composed: true,
        },
      ),
    );
  }

  private selectStatus(
    status: OrderFilterStatus,
  ): void {
    this.selectedStatus = status;

    this.dispatchEvent(
      new CustomEvent(
        'elan:order-filter-changed',
        {
          detail: {
            status,
          },
          bubbles: true,
          composed: true,
        },
      ),
    );
  }

  render() {
    return html`
      <div class="filters">
        <div
          class="status-filters"
          role="group"
          aria-label="Filter orders by status"
        >
          ${FILTER_OPTIONS.map(
            (option) => html`
              <button
                class=${`filter-button${
                  this.selectedStatus ===
                  option.value
                    ? ' active'
                    : ''
                }`}
                type="button"
                aria-pressed=${
                  this.selectedStatus ===
                  option.value
                    ? 'true'
                    : 'false'
                }
                @click=${() =>
                  this.selectStatus(
                    option.value,
                  )}
              >
                ${option.label}
              </button>
            `,
          )}
        </div>

        <md-outlined-text-field
          label="Search orders"
          placeholder="Search order number..."
          type="search"
          .value=${this.searchValue}
          @input=${this.handleSearch}
        >
          <md-icon slot="leading-icon">
            search
          </md-icon>
        </md-outlined-text-field>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'elan-order-filters':
      ElanOrderFilters;
  }
}