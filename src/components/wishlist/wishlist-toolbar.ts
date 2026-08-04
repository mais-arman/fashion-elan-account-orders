import { LitElement, css, html, nothing } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';

import '@material/web/button/outlined-button.js';
import '@material/web/icon/icon.js';
import '@material/web/select/outlined-select.js';
import '@material/web/select/select-option.js';
import '@material/web/textfield/outlined-text-field.js';

import type { WishlistSummary } from '../../models/wishlist.model';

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
  sortBy: WishlistSortOption = 'newest';

  @property({ type: Boolean })
  disabled = false;

  @state()
  private internalSearchTerm = '';

  private searchTimeoutId: number | undefined;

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
      border: 1px solid var(--elan-outline-variant, #e9dfe2);
      border-radius: 16px;
      background: var(--elan-surface, #ffffff);
      padding: 20px;
      box-shadow: 0 2px 10px rgb(33 26 29 / 5%);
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
      color: var(--elan-on-surface, #211a1d);
      font-size: 0.95rem;
      font-weight: 700;
      line-height: 1.4;
    }

    .summary-secondary {
      color: var(--elan-muted, #6f6267);
      font-size: 0.88rem;
      line-height: 1.4;
    }

    .separator {
      width: 4px;
      height: 4px;
      flex: 0 0 auto;
      border-radius: 50%;
      background: var(--elan-secondary, #c8a27a);
    }

    .clear-button {
      flex: 0 0 auto;
      --md-outlined-button-container-shape: 12px;
      --md-outlined-button-label-text-color: var(
        --elan-error,
        #ba1a1a
      );
      --md-outlined-button-outline-color: color-mix(
        in srgb,
        var(--elan-error, #ba1a1a) 42%,
        transparent
      );
      --md-outlined-button-hover-label-text-color: var(
        --elan-error,
        #ba1a1a
      );
      --md-outlined-button-label-text-font: Roboto, sans-serif;
      --md-outlined-button-label-text-weight: 600;
    }

    .controls {
      display: grid;
      grid-template-columns: minmax(220px, 1fr) minmax(190px, 240px);
      gap: 12px;
      align-items: center;
    }

    .search-field,
    .sort-field {
      width: 100%;
      --md-outlined-field-container-shape: 12px;
      --md-outlined-field-focus-outline-color: var(
        --elan-primary,
        #7b1e3a
      );
      --md-outlined-field-focus-label-text-color: var(
        --elan-primary,
        #7b1e3a
      );
      --md-outlined-text-field-input-text-font: Roboto, sans-serif;
      --md-outlined-select-text-field-input-text-font: Roboto,
        sans-serif;
    }

    .material-symbols-outlined {
      font-family: 'Material Symbols Outlined';
      font-size: 20px;
      font-style: normal;
      font-weight: normal;
      line-height: 1;
      letter-spacing: normal;
      text-transform: none;
      white-space: nowrap;
      word-wrap: normal;
      direction: ltr;
      font-feature-settings: 'liga';
      -webkit-font-feature-settings: 'liga';
      -webkit-font-smoothing: antialiased;
    }

    @media (max-width: 720px) {
      .toolbar {
        padding: 16px;
      }

      .summary-row {
        align-items: flex-start;
        flex-direction: column;
      }

      .clear-button {
        width: 100%;
      }

      .controls {
        grid-template-columns: minmax(0, 1fr);
      }
    }

    @media (max-width: 420px) {
      .summary {
        align-items: flex-start;
        flex-direction: column;
        gap: 3px;
      }

      .separator {
        display: none;
      }
    }
  `;

  protected willUpdate(
    changedProperties: Map<PropertyKey, unknown>,
  ): void {
    if (changedProperties.has('searchTerm')) {
      this.internalSearchTerm = this.searchTerm;
    }
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();

    if (this.searchTimeoutId !== undefined) {
      window.clearTimeout(this.searchTimeoutId);
    }
  }

  render() {
    const hasItems = this.summary.totalItems > 0;

    return html`
      <section class="toolbar" aria-label="Wishlist controls">
        <div class="summary-row">
          <div class="summary" aria-live="polite">
            <span class="summary-primary">
              ${this.getItemCountLabel()}
            </span>

            <span class="separator" aria-hidden="true"></span>

            <span class="summary-secondary">
              ${this.summary.availableItems} available
            </span>

            ${this.summary.unavailableItems > 0
              ? html`
                  <span
                    class="separator"
                    aria-hidden="true"
                  ></span>

                  <span class="summary-secondary">
                    ${this.summary.unavailableItems} unavailable
                  </span>
                `
              : nothing}
          </div>

          ${hasItems
            ? html`
                <md-outlined-button
                  class="clear-button"
                  ?disabled=${this.disabled}
                  @click=${this.handleClearRequested}
                >
                  <span
                    slot="icon"
                    class="material-symbols-outlined"
                  >
                    delete_sweep
                  </span>
                  Clear wishlist
                </md-outlined-button>
              `
            : nothing}
        </div>

        <div class="controls">
          <md-outlined-text-field
            class="search-field"
            label="Search wishlist"
            placeholder="Search by product, brand or category"
            .value=${this.internalSearchTerm}
            ?disabled=${this.disabled || !hasItems}
            @input=${this.handleSearchInput}
          >
            <span
              slot="leading-icon"
              class="material-symbols-outlined"
            >
              search
            </span>

            ${this.internalSearchTerm
              ? html`
                  <button
                    slot="trailing-icon"
                    type="button"
                    aria-label="Clear search"
                    title="Clear search"
                    @click=${this.handleClearSearch}
                    style="
                      display: grid;
                      place-items: center;
                      border: 0;
                      background: transparent;
                      padding: 4px;
                      color: inherit;
                      cursor: pointer;
                    "
                  >
                    <span class="material-symbols-outlined">
                      close
                    </span>
                  </button>
                `
              : nothing}
          </md-outlined-text-field>

          <md-outlined-select
            class="sort-field"
            label="Sort by"
            .value=${this.sortBy}
            ?disabled=${this.disabled || !hasItems}
            @change=${this.handleSortChange}
          >
            <md-select-option value="newest">
              <div slot="headline">Newest added</div>
            </md-select-option>

            <md-select-option value="oldest">
              <div slot="headline">Oldest added</div>
            </md-select-option>

            <md-select-option value="price-low-high">
              <div slot="headline">Price: Low to high</div>
            </md-select-option>

            <md-select-option value="price-high-low">
              <div slot="headline">Price: High to low</div>
            </md-select-option>

            <md-select-option value="name-a-z">
              <div slot="headline">Name: A to Z</div>
            </md-select-option>
          </md-outlined-select>
        </div>
      </section>
    `;
  }

  private handleSearchInput(event: Event): void {
    const field = event.currentTarget;

    if (!(field instanceof HTMLElement) || !('value' in field)) {
      return;
    }

    const value = String(field.value);
    this.internalSearchTerm = value;

    if (this.searchTimeoutId !== undefined) {
      window.clearTimeout(this.searchTimeoutId);
    }

    this.searchTimeoutId = window.setTimeout(() => {
      this.dispatchSearchChanged(value);
    }, 250);
  }

  private handleClearSearch(event: Event): void {
    event.preventDefault();
    event.stopPropagation();

    if (this.searchTimeoutId !== undefined) {
      window.clearTimeout(this.searchTimeoutId);
    }

    this.internalSearchTerm = '';
    this.dispatchSearchChanged('');
  }

  private handleSortChange(event: Event): void {
    const select = event.currentTarget;

    if (!(select instanceof HTMLElement) || !('value' in select)) {
      return;
    }

    const value = String(select.value);

    if (!this.isWishlistSortOption(value)) {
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

  private handleClearRequested(): void {
    if (this.disabled || this.summary.totalItems === 0) {
      return;
    }

    this.dispatchEvent(
      new CustomEvent<WishlistClearRequestedDetail>(
        'wishlist-clear-requested',
        {
          detail: {
            source: 'toolbar',
          },
          bubbles: true,
          composed: true,
        },
      ),
    );
  }

  private dispatchSearchChanged(searchTerm: string): void {
    this.dispatchEvent(
      new CustomEvent<WishlistSearchChangedDetail>(
        'wishlist-search-changed',
        {
          detail: {
            searchTerm: searchTerm.trim(),
          },
          bubbles: true,
          composed: true,
        },
      ),
    );
  }

  private getItemCountLabel(): string {
    const count = this.summary.totalItems;

    return `${count} ${count === 1 ? 'item' : 'items'} saved`;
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