import { LitElement, css, html, nothing } from 'lit';
import { customElement, property } from 'lit/decorators.js';

import type { WishlistItem } from '../../models/wishlist.model';

import './wishlist-card';

@customElement('wishlist-grid')
export class WishlistGrid extends LitElement {
  @property({ attribute: false })
  items: WishlistItem[] = [];

  @property({ type: String })
  removingProductId = '';

  static styles = css`
    :host {
      display: block;
      width: 100%;
    }

    * {
      box-sizing: border-box;
    }

    .grid {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 24px;
      width: 100%;
    }

    @media (max-width: 1180px) {
      .grid {
        grid-template-columns: repeat(3, minmax(0, 1fr));
      }
    }

    @media (max-width: 860px) {
      .grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 18px;
      }
    }

    @media (max-width: 520px) {
      .grid {
        grid-template-columns: minmax(0, 1fr);
        gap: 16px;
      }
    }
  `;

  render() {
    if (this.items.length === 0) {
      return nothing;
    }

    return html`
      <div class="grid" role="list" aria-label="Wishlist items">
        ${this.items.map(
          (item) => html`
            <wishlist-card
              role="listitem"
              .item=${item}
              .removing=${this.removingProductId ===
              item.productId}
            ></wishlist-card>
          `,
        )}
      </div>
    `;
  }
}