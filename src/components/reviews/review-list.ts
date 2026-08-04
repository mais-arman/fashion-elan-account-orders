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
  Review,
} from '../../models/review.model';

import './review-card';

@customElement(
  'review-list',
)
export class ReviewList
  extends LitElement
{
  @property({
    attribute: false,
  })
  reviews: Review[] = [];

  static styles = css`
    :host {
      display: block;
    }

    .list {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
  `;

  render() {
    return html`
      <div
        class="list"
        role="list"
        aria-label="Published reviews"
      >
        ${this.reviews.map(
          (review) => html`
            <review-card
              role="listitem"
              .review=${review}
            ></review-card>
          `,
        )}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'review-list':
      ReviewList;
  }
}