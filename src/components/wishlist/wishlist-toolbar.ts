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

import '@material/web/button/outlined-button.js';
import '@material/web/select/outlined-select.js';
import '@material/web/select/select-option.js';
import '@material/web/textfield/outlined-text-field.js';

import type {
  WishlistSummary,
} from '../../models/wishlist.model';

import '../shared/elan-confirm-dialog';

export type WishlistSortOption =
  | 'newest'
  | 'oldest'
  | 'price-low-high'
  | 'price-high-low'
  | 'name-a-z';

export interface WishlistSearchChangedDetail {
  searchTerm: string;
}

export interface WishlistSortChangedDetail {
  sortBy: WishlistSortOption;
}

export interface WishlistClearRequestedDetail {
  source: 'toolbar';
}

@customElement('wishlist-toolbar')
export class WishlistToolbar extends LitElement {
  @property({ attribute: false })
  summary: WishlistSummary = {
    totalItems: 0,
    availableItems: 0,
    unavailableItems: 0,
  };

  @property({ type: String })
  searchTerm = '';

  @property({ type: String })
  sortBy: WishlistSortOption =
    'newest';

  @property({ type: Boolean })
  disabled = false;

  @state()
  private internalSearchTerm = '';

  @state()
  private clearDialogOpen = false;

  private searchTimeoutId:
    number | undefined;

  static styles = css`
    :host {
      display: block;
      width: 100%;
    }

    * {
      box-sizing: border-box;
    }

    .toolbar {
      display: flex;
      flex-direction: column;
      gap: 18px;
      border: 1px solid
        var(
          --elan-outline-variant,
          #e9dfe2
        );
      border-radius: 16px;
      background:
        var(
          --elan-surface,
          #ffffff
        );
      padding: 20px;
    }

    .summary-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
    }

    .summary {
      display: flex;
      min-width: 0;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;
    }

    .summary-primary {
      color:
        var(
          --elan-on-surface,
          #211a1d
        );
      font-size: 0.95rem;
      font-weight: 700;
    }

    .summary-secondary {
      color:
        var(
          --elan-muted,
          #6f6267
        );
      font-size: 0.88rem;
    }

    .separator {
      width: 4px;
      height: 4px;
      border-radius: 50%;
      background:
        var(
          --elan-secondary,
          #c8a27a
        );
    }

    .clear-button {
      --md-outlined-button-container-shape:
        12px;

      --md-outlined-button-label-text-color:
        var(
          --elan-error,
          #ba1a1a
        );

      --md-outlined-button-outline-color:
        rgb(186 26 26 / 42%);
    }

    .controls {
      display: grid;
      grid-template-columns:
        minmax(220px, 1fr)
        minmax(190px, 240px);
      gap: 12px;
    }

    .search-field,
    .sort-field {
      width: 100%;

      --md-outlined-field-container-shape:
        12px;

      --md-outlined-field-focus-outline-color:
        var(
          --elan-primary,
          #7b1e3a
        );
    }

    .clear-search-button {
      display: grid;
      place-items: center;
      border: 0;
      background: transparent;
      padding: 4px;
      color: inherit;
      font-size: 20px;
      cursor: pointer;
    }

    @media (max-width: 720px) {
      .toolbar {
        padding: 16px;
      }

      .summary-row {
        align-items: stretch;
        flex-direction: column;
      }

      .clear-button {
        width: 100%;
      }

      .controls {
        grid-template-columns:
          minmax(0, 1fr);
      }
    }
  `;

  protected willUpdate(
    changedProperties:
      Map<PropertyKey, unknown>,
  ): void {
    if (
      changedProperties.has(
        'searchTerm',
      )
    ) {
      this.internalSearchTerm =
        this.searchTerm;
    }
  }

  disconnectedCallback(): void {
    if (
      this.searchTimeoutId !==
      undefined
    ) {
      window.clearTimeout(
        this.searchTimeoutId,
      );
    }

    super.disconnectedCallback();
  }

  render() {
    const hasItems =
      this.summary.totalItems >
      0;

    return html`
      <section
        class="toolbar"
        aria-label="Wishlist controls"
      >
        <div class="summary-row">
          <div
            class="summary"
            aria-live="polite"
          >
            <span class="summary-primary">
              ${this.getItemCountLabel()}
            </span>

            <span
              class="separator"
              aria-hidden="true"
            ></span>

            <span class="summary-secondary">
              ${this.summary.availableItems}
              available
            </span>

            ${this.summary
                .unavailableItems > 0
              ? html`
                  <span
                    class="separator"
                    aria-hidden="true"
                  ></span>

                  <span
                    class="summary-secondary"
                  >
                    ${this.summary
                      .unavailableItems}
                    unavailable
                  </span>
                `
              : nothing}
          </div>

          ${hasItems
            ? html`
                <md-outlined-button
                  class="clear-button"
                  ?disabled=${this.disabled}
                  @click=${this.requestClear}
                >
                  Clear wishlist
                </md-outlined-button>
              `
            : nothing}
        </div>

        <div class="controls">
          <md-outlined-text-field
            class="search-field"
            label="Search wishlist"
            placeholder="Product, brand or category"
            .value=${this.internalSearchTerm}
            ?disabled=${this.disabled ||
            !hasItems}
            @input=${this.handleSearchInput}
          >
            ${this.internalSearchTerm
              ? html`
                  <button
                    class="clear-search-button"
                    slot="trailing-icon"
                    type="button"
                    aria-label="Clear search"
                    title="Clear search"
                    @click=${this.handleClearSearch}
                  >
                    ×
                  </button>
                `
              : nothing}
          </md-outlined-text-field>

          <md-outlined-select
            class="sort-field"
            label="Sort by"
            .value=${this.sortBy}
            ?disabled=${this.disabled ||
            !hasItems}
            @change=${this.handleSortChange}
          >
            <md-select-option
              value="newest"
            >
              <div slot="headline">
                Newest added
              </div>
            </md-select-option>

            <md-select-option
              value="oldest"
            >
              <div slot="headline">
                Oldest added
              </div>
            </md-select-option>

            <md-select-option
              value="price-low-high"
            >
              <div slot="headline">
                Price: Low to high
              </div>
            </md-select-option>

            <md-select-option
              value="price-high-low"
            >
              <div slot="headline">
                Price: High to low
              </div>
            </md-select-option>

            <md-select-option
              value="name-a-z"
            >
              <div slot="headline">
                Name: A to Z
              </div>
            </md-select-option>
          </md-outlined-select>
        </div>
      </section>

      <elan-confirm-dialog
        .open=${this.clearDialogOpen}
        heading="Clear your wishlist?"
        description=${`All ${this.summary.totalItems} saved items will be removed from your wishlist.`}
        confirmLabel="Clear wishlist"
        cancelLabel="Keep items"
        action="clear-wishlist"
        tone="danger"
        .busy=${this.disabled}
        @elan:confirm=${this.confirmClear}
        @elan:cancel=${this.cancelClear}
      ></elan-confirm-dialog>
    `;
  }

  private requestClear(): void {
    if (
      this.disabled ||
      this.summary.totalItems ===
        0
    ) {
      return;
    }

    this.clearDialogOpen = true;
  }

  private confirmClear(): void {
    this.clearDialogOpen = false;

    this.dispatchEvent(
      new CustomEvent<WishlistClearRequestedDetail>(
        'wishlist-clear-requested',
        {
          detail: {
            source:
              'toolbar',
          },

          bubbles: true,
          composed: true,
        },
      ),
    );
  }

  private cancelClear(): void {
    this.clearDialogOpen = false;
  }

  private handleSearchInput(
    event: Event,
  ): void {
    const field =
      event.currentTarget;

    if (
      !(
        field instanceof
        HTMLElement
      ) ||
      !('value' in field)
    ) {
      return;
    }

    const value =
      String(field.value);

    this.internalSearchTerm =
      value;

    if (
      this.searchTimeoutId !==
      undefined
    ) {
      window.clearTimeout(
        this.searchTimeoutId,
      );
    }

    this.searchTimeoutId =
      window.setTimeout(
        () => {
          this.dispatchSearchChanged(
            value,
          );
        },
        250,
      );
  }

  private handleClearSearch(
    event: Event,
  ): void {
    event.preventDefault();
    event.stopPropagation();

    if (
      this.searchTimeoutId !==
      undefined
    ) {
      window.clearTimeout(
        this.searchTimeoutId,
      );
    }

    this.internalSearchTerm = '';
    this.dispatchSearchChanged('');
  }

  private handleSortChange(
    event: Event,
  ): void {
    const select =
      event.currentTarget;

    if (
      !(
        select instanceof
        HTMLElement
      ) ||
      !('value' in select)
    ) {
      return;
    }

    const value =
      String(select.value);

    if (
      !this.isWishlistSortOption(
        value,
      )
    ) {
      return;
    }

    this.dispatchEvent(
      new CustomEvent<WishlistSortChangedDetail>(
        'wishlist-sort-changed',
        {
          detail: {
            sortBy: value,
          },

          bubbles: true,
          composed: true,
        },
      ),
    );
  }

  private dispatchSearchChanged(
    searchTerm: string,
  ): void {
    this.dispatchEvent(
      new CustomEvent<WishlistSearchChangedDetail>(
        'wishlist-search-changed',
        {
          detail: {
            searchTerm:
              searchTerm.trim(),
          },

          bubbles: true,
          composed: true,
        },
      ),
    );
  }

  private getItemCountLabel(): string {
    const count =
      this.summary.totalItems;

    return `${count} ${
      count === 1
        ? 'item'
        : 'items'
    } saved`;
  }

  private isWishlistSortOption(
    value: string,
  ): value is WishlistSortOption {
    return [
      'newest',
      'oldest',
      'price-low-high',
      'price-high-low',
      'name-a-z',
    ].includes(value);
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'wishlist-toolbar':
      WishlistToolbar;
  }
}