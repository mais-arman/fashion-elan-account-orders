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
  ReviewSummary,
} from '../../models/review.model';

@customElement(
  'review-summary',
)
export class ReviewSummaryCard
  extends LitElement
{
  @property({
    attribute: false,
  })
  summary: ReviewSummary = {
    totalReviews: 0,
    averageRating: 0,
    fiveStarReviews: 0,
  };

  static styles = css`
    :host {
      display: block;
    }

    * {
      box-sizing: border-box;
    }

    .summary {
      display: grid;
      grid-template-columns:
        repeat(
          3,
          minmax(0, 1fr)
        );
      gap: 12px;
    }

    .item {
      min-width: 0;
      border: 1px solid
        var(
          --elan-color-divider,
          rgb(33 26 29 / 10%)
        );
      border-radius: 16px;
      background:
        var(
          --elan-color-surface,
          #ffffff
        );
      padding: 18px;
    }

    .value {
      margin: 0;
      color:
        var(
          --elan-color-primary,
          #7b1e3a
        );
      font-size: 1.55rem;
      font-weight: 800;
      line-height: 1.2;
    }

    .label {
      margin: 6px 0 0;
      color:
        var(
          --elan-color-text-muted,
          #6f6267
        );
      font-size: 0.82rem;
      line-height: 1.4;
    }

    @media (
      max-width: 560px
    ) {
      .summary {
        grid-template-columns:
          minmax(0, 1fr);
      }
    }
  `;

  render() {
    return html`
      <section
        class="summary"
        aria-label="Review summary"
      >
        <article class="item">
          <p class="value">
            ${this.summary
              .totalReviews}
          </p>

          <p class="label">
            Published reviews
          </p>
        </article>

        <article class="item">
          <p class="value">
            ${this.summary
              .averageRating
              .toFixed(1)}
          </p>

          <p class="label">
            Average rating
          </p>
        </article>

        <article class="item">
          <p class="value">
            ${this.summary
              .fiveStarReviews}
          </p>

          <p class="label">
            Five-star reviews
          </p>
        </article>
      </section>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'review-summary':
      ReviewSummaryCard;
  }
}