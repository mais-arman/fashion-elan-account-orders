import {
  LitElement,
  css,
  html,
  nothing,
} from 'lit';

import {
  customElement,
  property,
  queryAll,
  state,
} from 'lit/decorators.js';

import '@material/web/button/filled-button.js';
import '@material/web/button/text-button.js';
import '@material/web/textfield/outlined-text-field.js';

import type {
  ReviewInput,
  ReviewableProduct,
} from '../../models/review.model';

export interface ReviewFormSubmittedDetail {
  input: Omit<
    ReviewInput,
    'userId' | 'reviewerName'
  >;
}

@customElement('review-form')
export class ReviewForm extends LitElement {
  @property({
    attribute: false,
  })
  product: ReviewableProduct | null = null;

  @property({
    type: Boolean,
  })
  submitting = false;

  @state()
  private rating = 0;

  @state()
  private reviewTitle = '';

  @state()
  private comment = '';

  @state()
  private errorMessage = '';

  @queryAll('.star')
  private starButtons!: NodeListOf<HTMLButtonElement>;

  static styles = css`
    :host {
      display: block;
    }

    * {
      box-sizing: border-box;
    }

    .form {
      display: flex;
      flex-direction: column;
      gap: 18px;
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
      padding: 22px;
    }

    .product {
      display: flex;
      align-items: center;
      gap: 14px;
    }

    .product-image {
      display: block;
      width: 72px;
      height: 88px;
      flex: 0 0 auto;
      border-radius: 12px;
      background: #fff9f6;
      object-fit: cover;
    }

    .product-content {
      min-width: 0;
    }

    .product-name {
      margin: 0;
      color:
        var(
          --elan-color-text,
          #211a1d
        );
      font-size: 1rem;
      line-height: 1.4;
    }

    .product-order {
      margin: 5px 0 0;
      color:
        var(
          --elan-color-text-muted,
          #6f6267
        );
      font-size: 0.84rem;
    }

    .rating-section {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .rating-label {
      margin: 0;
      color:
        var(
          --elan-color-text,
          #211a1d
        );
      font-size: 0.9rem;
      font-weight: 700;
    }

    .rating-instructions {
      margin: 0;
      color:
        var(
          --elan-color-text-muted,
          #6f6267
        );
      font-size: 0.78rem;
      line-height: 1.5;
    }

    .stars {
      display: flex;
      width: fit-content;
      flex-wrap: wrap;
      gap: 6px;
    }

    .star {
      display: grid;
      width: 44px;
      height: 44px;
      place-items: center;
      border: 0;
      border-radius: 50%;
      background: transparent;
      padding: 0;
      color: #d8cfd2;
      font-family: Arial, sans-serif;
      font-size: 38px;
      line-height: 1;
      cursor: pointer;
      transition:
        color 160ms ease,
        background-color 160ms ease,
        transform 160ms ease;
    }

    .star:hover {
      background:
        rgb(
          200 162 122 /
          12%
        );
      color: #c8a27a;
      transform: scale(1.08);
    }

    .star.active {
      color:
        var(
          --elan-color-secondary,
          #c8a27a
        );
    }

    .star:focus-visible {
      outline: 3px solid
        rgb(
          123 30 58 /
          35%
        );
      outline-offset: 2px;
      background:
        rgb(
          123 30 58 /
          8%
        );
    }

    .rating-value {
      min-height: 20px;
      margin: 0;
      color:
        var(
          --elan-color-text-muted,
          #6f6267
        );
      font-size: 0.82rem;
      line-height: 1.4;
    }

    .field {
      width: 100%;

      --md-outlined-field-container-shape:
        12px;

      --md-outlined-field-focus-outline-color:
        var(
          --elan-color-primary,
          #7b1e3a
        );

      --md-outlined-field-focus-label-text-color:
        var(
          --elan-color-primary,
          #7b1e3a
        );
    }

    .error {
      border: 1px solid
        rgb(
          186 26 26 /
          18%
        );
      border-radius: 12px;
      background:
        rgb(
          186 26 26 /
          9%
        );
      padding: 12px 14px;
      color:
        var(
          --elan-color-error,
          #ba1a1a
        );
      font-size: 0.84rem;
      line-height: 1.5;
    }

    .actions {
      display: flex;
      justify-content: flex-end;
      gap: 10px;
    }

    .submit-button {
      --md-filled-button-container-color:
        var(
          --elan-color-primary,
          #7b1e3a
        );

      --md-filled-button-label-text-color:
        #ffffff;

      --md-filled-button-container-shape:
        12px;
    }

    .cancel-button {
      --md-text-button-label-text-color:
        var(
          --elan-color-primary,
          #7b1e3a
        );
    }

    @media (max-width: 520px) {
      .form {
        padding: 18px;
      }

      .star {
        width: 40px;
        height: 40px;
        font-size: 34px;
      }

      .actions {
        flex-direction: column-reverse;
      }

      .actions > * {
        width: 100%;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .star {
        transition: none;
      }

      .star:hover {
        transform: none;
      }
    }
  `;

  protected updated(
    changedProperties: Map<PropertyKey, unknown>,
  ): void {
    if (
      changedProperties.has('product')
    ) {
      this.rating = 0;
      this.reviewTitle = '';
      this.comment = '';
      this.errorMessage = '';
    }
  }

  render() {
    if (!this.product) {
      return nothing;
    }

    return html`
      <form
        class="form"
        novalidate
        aria-label=${`Review ${this.product.productName}`}
        @submit=${this.submitReview}
      >
        <div class="product">
          <img
            class="product-image"
            src=${this.product.productImageUrl}
            alt=${this.product.productName}
            @error=${this.handleImageError}
          />

          <div class="product-content">
            <h2 class="product-name">
              ${this.product.productName}
            </h2>

            <p class="product-order">
              Order ${this.product.orderNumber}
            </p>
          </div>
        </div>

        <fieldset
          class="rating-section"
          style="
            margin: 0;
            border: 0;
            padding: 0;
          "
        >
          <legend class="rating-label">
            Your rating
          </legend>

          <p
            id="rating-instructions"
            class="rating-instructions"
          >
            Use the arrow keys to choose a rating from 1 to 5.
          </p>

          <div
            class="stars"
            role="radiogroup"
            aria-label="Product rating"
            aria-describedby="rating-instructions rating-value"
            @keydown=${this.handleRatingKeyDown}
          >
            ${[1, 2, 3, 4, 5].map(
              (value) => html`
                <button
                  class=${`star ${
                    value <= this.rating
                      ? 'active'
                      : ''
                  }`}
                  type="button"
                  role="radio"
                  tabindex=${
                    this.getStarTabIndex(value)
                  }
                  aria-checked=${String(
                    value === this.rating,
                  )}
                  aria-label=${`${value} ${
                    value === 1
                      ? 'star'
                      : 'stars'
                  }`}
                  title=${`${value} ${
                    value === 1
                      ? 'star'
                      : 'stars'
                  }`}
                  @click=${() =>
                    this.selectRating(
                      value,
                      true,
                    )}
                >
                  <span aria-hidden="true">
                    ${value <= this.rating
                      ? '★'
                      : '☆'}
                  </span>
                </button>
              `,
            )}
          </div>

          <p
            id="rating-value"
            class="rating-value"
            aria-live="polite"
          >
            ${this.rating > 0
              ? `${this.rating} out of 5 stars selected`
              : 'No rating selected'}
          </p>
        </fieldset>

        <md-outlined-text-field
          class="field"
          label="Review title"
          required
          maxlength="80"
          supporting-text=${`${this.reviewTitle.length}/80`}
          .value=${this.reviewTitle}
          @input=${this.handleTitleInput}
        ></md-outlined-text-field>

        <md-outlined-text-field
          class="field"
          type="textarea"
          label="Your review"
          required
          rows="5"
          maxlength="500"
          supporting-text=${`${this.comment.length}/500`}
          .value=${this.comment}
          @input=${this.handleCommentInput}
        ></md-outlined-text-field>

        ${this.errorMessage
          ? html`
              <div
                class="error"
                role="alert"
                aria-live="assertive"
              >
                ${this.errorMessage}
              </div>
            `
          : nothing}

        <div class="actions">
          <md-text-button
            class="cancel-button"
            type="button"
            ?disabled=${this.submitting}
            @click=${this.cancel}
          >
            Cancel
          </md-text-button>

          <md-filled-button
            class="submit-button"
            type="submit"
            ?disabled=${this.submitting}
          >
            ${this.submitting
              ? 'Publishing review...'
              : 'Publish review'}
          </md-filled-button>
        </div>
      </form>
    `;
  }

  private getStarTabIndex(
    value: number,
  ): number {
    if (this.rating === 0) {
      return value === 1
        ? 0
        : -1;
    }

    return value === this.rating
      ? 0
      : -1;
  }

  private selectRating(
    value: number,
    focusSelectedStar = false,
  ): void {
    this.rating =
      Math.min(
        5,
        Math.max(1, value),
      );

    this.errorMessage = '';

    if (focusSelectedStar) {
      this.focusStar(
        this.rating,
      );
    }
  }

  private handleRatingKeyDown(
    event: KeyboardEvent,
  ): void {
    const currentRating =
      this.rating > 0
        ? this.rating
        : 1;

    let nextRating =
      currentRating;

    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowUp':
        nextRating =
          currentRating === 5
            ? 1
            : currentRating + 1;
        break;

      case 'ArrowLeft':
      case 'ArrowDown':
        nextRating =
          currentRating === 1
            ? 5
            : currentRating - 1;
        break;

      case 'Home':
        nextRating = 1;
        break;

      case 'End':
        nextRating = 5;
        break;

      case 'Enter':
      case ' ':
        event.preventDefault();

        if (this.rating === 0) {
          this.selectRating(
            1,
            true,
          );
        }

        return;

      default:
        return;
    }

    event.preventDefault();

    this.selectRating(
      nextRating,
      true,
    );
  }

  private focusStar(
    value: number,
  ): void {
    this.updateComplete.then(
      () => {
        const star =
          this.starButtons[
            value - 1
          ];

        star?.focus();
      },
    );
  }

  private handleTitleInput(
    event: Event,
  ): void {
    const field =
      event.currentTarget;

    if (
      field instanceof HTMLElement &&
      'value' in field
    ) {
      this.reviewTitle =
        String(field.value);

      this.errorMessage = '';
    }
  }

  private handleCommentInput(
    event: Event,
  ): void {
    const field =
      event.currentTarget;

    if (
      field instanceof HTMLElement &&
      'value' in field
    ) {
      this.comment =
        String(field.value);

      this.errorMessage = '';
    }
  }

  private submitReview(
    event: SubmitEvent,
  ): void {
    event.preventDefault();

    if (
      !this.product ||
      this.submitting
    ) {
      return;
    }

    const normalizedTitle =
      this.reviewTitle.trim();

    const normalizedComment =
      this.comment.trim();

    if (this.rating < 1) {
      this.errorMessage =
        'Choose a rating from 1 to 5 stars.';

      this.focusStar(1);
      return;
    }

    if (
      normalizedTitle.length < 3
    ) {
      this.errorMessage =
        'Review title must contain at least 3 characters.';

      this.focusTextField(
        0,
      );

      return;
    }

    if (
      normalizedTitle.length > 80
    ) {
      this.errorMessage =
        'Review title cannot exceed 80 characters.';

      this.focusTextField(
        0,
      );

      return;
    }

    if (
      normalizedComment.length < 10
    ) {
      this.errorMessage =
        'Review comment must contain at least 10 characters.';

      this.focusTextField(
        1,
      );

      return;
    }

    if (
      normalizedComment.length > 500
    ) {
      this.errorMessage =
        'Review comment cannot exceed 500 characters.';

      this.focusTextField(
        1,
      );

      return;
    }

    this.errorMessage = '';

    this.dispatchEvent(
      new CustomEvent<ReviewFormSubmittedDetail>(
        'review-form-submitted',
        {
          detail: {
            input: {
              orderId:
                this.product.orderId,

              orderNumber:
                this.product.orderNumber,

              productId:
                this.product.productId,

              productName:
                this.product.productName,

              productImageUrl:
                this.product.productImageUrl,

              rating:
                this.rating,

              title:
                normalizedTitle,

              comment:
                normalizedComment,
            },
          },

          bubbles: true,
          composed: true,
        },
      ),
    );
  }

  private focusTextField(
    index: number,
  ): void {
    const fields =
      this.renderRoot
        .querySelectorAll<HTMLElement>(
          'md-outlined-text-field',
        );

    fields[index]?.focus();
  }

  private cancel(): void {
    this.dispatchEvent(
      new CustomEvent(
        'review-form-cancelled',
        {
          bubbles: true,
          composed: true,
        },
      ),
    );
  }

  private handleImageError(
    event: Event,
  ): void {
    const image =
      event.currentTarget;

    if (
      !(
        image instanceof
        HTMLImageElement
      )
    ) {
      return;
    }

    image.onerror = null;

    image.src =
      'https://placehold.co/800x1000/FFF9F6/7B1E3A?text=ELAN';
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'review-form':
      ReviewForm;
  }
}