import {
  LitElement,
  css,
  html,
} from 'lit';

import {
  customElement,
  property,
} from 'lit/decorators.js';

import '@material/web/button/filled-button.js';
import '@material/web/icon/icon.js';

import type {
  Order,
} from '../../models/order.model';

import '../shared/elan-empty-state';
import './order-card';

@customElement('elan-order-list')
export class ElanOrderList extends LitElement {
  @property({ attribute: false })
  orders: Order[] = [];

  @property({ type: Boolean })
  hasActiveFilters = false;

  static styles = css`
    :host {
      display: block;
    }

    .order-list {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    md-filled-button {
      --md-sys-color-primary:
        var(
          --elan-color-primary,
          var(--color-primary, #7b1e3a)
        );
      --md-sys-color-on-primary: #ffffff;
      --md-sys-shape-corner-full: 12px;
    }
  `;

  private handleBrowseProducts(): void {
    this.dispatchEvent(
      new CustomEvent(
        'elan:navigate',
        {
          detail: {
            path: '/',
          },
          bubbles: true,
          composed: true,
          cancelable: true,
        },
      ),
    );
  }

  private handleClearFilters(): void {
    this.dispatchEvent(
      new CustomEvent(
        'elan:order-filters-cleared',
        {
          bubbles: true,
          composed: true,
        },
      ),
    );
  }

  render() {
    if (this.orders.length === 0) {
      return html`
        <elan-empty-state
          icon=${
            this.hasActiveFilters
              ? 'search_off'
              : 'shopping_bag'
          }
          heading=${
            this.hasActiveFilters
              ? 'No matching orders'
              : 'No orders yet'
          }
          description=${
            this.hasActiveFilters
              ? 'Try changing the selected status or search term.'
              : 'Your completed purchases will appear here.'
          }
        >
          ${this.hasActiveFilters
            ? html`
                <md-filled-button
                  slot="actions"
                  @click=${
                    this
                      .handleClearFilters
                  }
                >
                  Clear filters
                </md-filled-button>
              `
            : html`
                <md-filled-button
                  slot="actions"
                  @click=${
                    this
                      .handleBrowseProducts
                  }
                >
                  <md-icon slot="icon">
                    storefront
                  </md-icon>

                  Start shopping
                </md-filled-button>
              `}
        </elan-empty-state>
      `;
    }

    return html`
      <div class="order-list">
        ${this.orders.map(
          (order) => html`
            <elan-order-card
              .order=${order}
            ></elan-order-card>
          `,
        )}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'elan-order-list': ElanOrderList;
  }
}