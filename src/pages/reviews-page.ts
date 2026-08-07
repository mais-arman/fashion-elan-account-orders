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

import '../components/account/account-layout';
import '../components/reviews';
import '../components/shared/elan-empty-state';
import '../components/shared/elan-loading-state';
import '../components/shared/elan-page-container';
import '../components/shared/elan-section-header';
import '../components/shared/elan-surface-card';

import type {
  ReviewRemoveRequestedDetail,
} from '../components/reviews/review-card';

import type {
  ReviewFormSubmittedDetail,
} from '../components/reviews/review-form';

import type {
  ReviewProductSelectedDetail,
} from '../components/reviews/reviewable-product-card';

import {
  APP_EVENTS,
} from '../events/event-names';

import type {
  ReviewSubmittedDetail,
} from '../events/event-types';

import type {
  CustomerProfile,
} from '../models/profile.model';

import type {
  Review,
  ReviewableProduct,
  ReviewSummary,
} from '../models/review.model';

import {
  OrderError,
  orderService,
} from '../services/order.service';

import {
  ProfileError,
  profileService,
} from '../services/profile.service';

import {
  ReviewError,
  reviewService,
} from '../services/review.service';

type MessageType =
  | 'success'
  | 'error'
  | '';

@customElement(
  'elan-reviews-page',
)
export class ElanReviewsPage
  extends LitElement
{
  @property({ type: String, reflect: true })
  route = '';

  @state()
  private profile:
    CustomerProfile | null =
      null;

  @state()
  private reviews:
    Review[] = [];

  @state()
  private reviewableProducts:
    ReviewableProduct[] = [];

  @state()
  private selectedProduct:
    ReviewableProduct | null =
      null;

  @state()
  private isLoading = true;

  @state()
  private isSubmitting = false;

  @state()
  private message = '';

  @state()
  private messageType:
    MessageType = '';

  private messageTimeoutId:
    number | undefined;

  static styles = css`
    :host {
      display: block;
      min-height: 100%;
      background:
        var(
          --elan-color-background,
          #fff9f6
        );
      color:
        var(
          --elan-color-text,
          #211a1d
        );
    }

    * {
      box-sizing: border-box;
    }

    .page-content {
      display: flex;
      min-width: 0;
      flex-direction: column;
      gap: 24px;
    }

    .section-content {
      display: flex;
      min-width: 0;
      flex-direction: column;
      gap: 20px;
    }

    .product-list {
      display: flex;
      flex-direction: column;
      gap: 14px;
    }

    .message {
      border: 1px solid transparent;
      border-radius: 12px;
      padding: 14px 16px;
      font-size: 0.9rem;
      font-weight: 500;
      line-height: 1.5;
    }

    .message.success {
      border-color:
        rgb(
          42 112 72 /
          18%
        );
      background:
        rgb(
          42 112 72 /
          10%
        );
      color: #25643e;
    }

    .message.error {
      border-color:
        rgb(
          186 26 26 /
          18%
        );
      background:
        rgb(
          186 26 26 /
          9%
        );
      color:
        var(
          --elan-color-error,
          #ba1a1a
        );
    }

    .section-heading {
      margin: 0;
      color:
        var(
          --elan-color-text,
          #211a1d
        );
      font-size: 1.15rem;
      line-height: 1.4;
    }

    .section-description {
      margin: 6px 0 0;
      color:
        var(
          --elan-color-text-muted,
          #6f6267
        );
      line-height: 1.6;
    }

    @media (
      max-width: 600px
    ) {
      .page-content {
        gap: 18px;
      }
    }
  `;

  connectedCallback(): void {
    super.connectedCallback();

    this.loadPageData();
  }

  disconnectedCallback(): void {
    if (
      this.messageTimeoutId !==
      undefined
    ) {
      window.clearTimeout(
        this.messageTimeoutId,
      );
    }

    super.disconnectedCallback();
  }

  render() {
    if (this.isLoading) {
      return html`
        <elan-page-container
          size="wide"
        >
          <elan-loading-state
            label="Loading your reviews..."
          ></elan-loading-state>
        </elan-page-container>
      `;
    }

    return html`
      <elan-page-container
        size="wide"
      >
        <elan-account-layout
          .currentPath=${
            this.currentPath
          }
          .basePath=${
            this.accountBasePath
          }
          .userName=${
            this.displayName
          }
          .userEmail=${
            this.profile
              ?.email ?? ''
          }
          .avatarUrl=${
            this.profile
              ?.avatarUrl ?? ''
          }
        >
          <div
            class="page-content"
            @review-product-selected=${
              this.handleProductSelected
            }
            @review-form-submitted=${
              this.handleReviewSubmitted
            }
            @review-form-cancelled=${
              this.handleFormCancelled
            }
            @review-remove-requested=${
              this.handleReviewRemoveRequested
            }
          >
            ${this.message
              ? html`
                  <div
                    class="message ${this.messageType}"
                    role=${
                      this.messageType ===
                      'error'
                        ? 'alert'
                        : 'status'
                    }
                    aria-live="polite"
                  >
                    ${this.message}
                  </div>
                `
              : nothing}

            <elan-surface-card
              padding="large"
              ariaLabel="Reviews overview"
            >
              <div
                class="section-content"
              >
                <elan-section-header
                  heading="Reviews & ratings"
                  description="Share feedback about delivered products and manage your published reviews."
                  eyebrow="Your experience"
                  .headingLevel=${1}
                ></elan-section-header>

                <review-summary
                  .summary=${
                    this.reviewSummary
                  }
                ></review-summary>
              </div>
            </elan-surface-card>

            ${this.selectedProduct
              ? html`
                  <review-form
                    .product=${
                      this.selectedProduct
                    }
                    .submitting=${
                      this.isSubmitting
                    }
                  ></review-form>
                `
              : this
                  .renderReviewableProducts()}

            ${this
              .renderPublishedReviews()}
          </div>
        </elan-account-layout>
      </elan-page-container>
    `;
  }

  private renderReviewableProducts() {
    if (
      this.reviewableProducts
        .length === 0
    ) {
      return html`
        <elan-surface-card
          padding="none"
          ariaLabel="No products to review"
        >
          <elan-empty-state
            icon="rate_review"
            heading="No products waiting for a review"
            description="Products from delivered orders will appear here until you review them."
            compact
          ></elan-empty-state>
        </elan-surface-card>
      `;
    }

    return html`
      <elan-surface-card
        padding="large"
        ariaLabel="Products to review"
      >
        <section
          class="section-content"
        >
          <div>
            <h2
              class="section-heading"
            >
              Ready to review
            </h2>

            <p
              class="section-description"
            >
              You can review each
              product from a delivered
              order once.
            </p>
          </div>

          <div
            class="product-list"
          >
            ${this.reviewableProducts.map(
              (product) => html`
                <reviewable-product-card
                  .product=${product}
                ></reviewable-product-card>
              `,
            )}
          </div>
        </section>
      </elan-surface-card>
    `;
  }

  private renderPublishedReviews() {
    if (
      this.reviews.length === 0
    ) {
      return html`
        <elan-surface-card
          padding="none"
          ariaLabel="No published reviews"
        >
          <elan-empty-state
            icon="reviews"
            heading="You have not published any reviews"
            description="Your product reviews will appear here after submission."
            compact
          ></elan-empty-state>
        </elan-surface-card>
      `;
    }

    return html`
      <elan-surface-card
        padding="large"
        ariaLabel="Published reviews"
      >
        <section
          class="section-content"
        >
          <div>
            <h2
              class="section-heading"
            >
              Published reviews
            </h2>

            <p
              class="section-description"
            >
              ${this.reviews.length}
              ${this.reviews
                  .length === 1
                ? 'review'
                : 'reviews'}
            </p>
          </div>

          <review-list
            .reviews=${
              this.reviews
            }
          ></review-list>
        </section>
      </elan-surface-card>
    `;
  }

  private loadPageData(): void {
    this.isLoading = true;
    this.clearMessage();

    try {
      this.profile =
        profileService.getProfile();

      this.refreshReviews();
    } catch (
      error: unknown
    ) {
      if (
        error instanceof
          ProfileError ||
        error instanceof
          ReviewError ||
        error instanceof
          OrderError
      ) {
        this.showMessage(
          error.message,
          'error',
        );
      } else {
        this.showMessage(
          'Unable to load the reviews page.',
          'error',
        );
      }
    } finally {
      this.isLoading = false;
    }
  }

  private refreshReviews(): void {
    if (!this.profile) {
      this.reviews = [];
      this.reviewableProducts =
        [];

      return;
    }

    const userId =
      this.profile.userId;

    this.reviews =
      reviewService.getReviews(
        userId,
      );

    const orders =
      orderService.getOrders();

    this.reviewableProducts =
      orders
        .filter(
          (order) =>
            order.status ===
            'delivered',
        )
        .flatMap(
          (order) =>
            order.products.map(
              (
                product,
              ): ReviewableProduct => ({
                orderId:
                  order.id,

                orderNumber:
                  order.orderNumber,

                productId:
                  product.productId,

                productName:
                  product.name,

                productImageUrl:
                  product.imageUrl,

                size:
                  product.size,

                color:
                  product.color,

                purchasedAt:
                  order.createdAt,
              }),
            ),
        )
        .filter(
          (product) =>
            !reviewService
              .hasReviewedProduct(
                userId,
                product.orderId,
                product.productId,
              ),
        )
        .sort(
          (
            firstProduct,
            secondProduct,
          ) =>
            new Date(
              secondProduct.purchasedAt,
            ).getTime() -
            new Date(
              firstProduct.purchasedAt,
            ).getTime(),
        );
  }

  private get reviewSummary():
    ReviewSummary {
    return reviewService
      .getSummary(
        this.reviews,
      );
  }

  private get displayName():
    string {
    if (!this.profile) {
      return 'ELAN Customer';
    }

    return (
      [
        this.profile
          .firstName,
        this.profile
          .lastName,
      ]
        .filter(Boolean)
        .join(' ')
        .trim() ||
      'ELAN Customer'
    );
  }

  private get currentPath():
    string {
    return window
      .location.pathname;
  }

  private get accountBasePath():
    string {
    return this.currentPath
      .startsWith(
        '/account',
      )
      ? '/account'
      : '';
  }

  private handleProductSelected(
    event: CustomEvent<
      ReviewProductSelectedDetail
    >,
  ): void {
    event.stopPropagation();

    this.selectedProduct =
      event.detail.product;

    this.clearMessage();
  }

  private handleFormCancelled(): void {
    this.selectedProduct =
      null;

    this.clearMessage();
  }

  private handleReviewSubmitted(
    event: CustomEvent<
      ReviewFormSubmittedDetail
    >,
  ): void {
    event.stopPropagation();

    if (
      !this.profile ||
      this.isSubmitting
    ) {
      return;
    }

    this.isSubmitting = true;

    try {
      const review =
        reviewService.addReview(
          {
            ...event.detail
              .input,

            userId:
              this.profile
                .userId,

            reviewerName:
              this.displayName,
          },
        );

      this.selectedProduct =
        null;

      this.refreshReviews();

      const detail:
        ReviewSubmittedDetail = {
        review,

        reviews: [
          ...this.reviews,
        ],

        summary:
          this.reviewSummary,
      };

      this.dispatchEvent(
        new CustomEvent<
          ReviewSubmittedDetail
        >(
          APP_EVENTS
            .REVIEW_SUBMITTED,
          {
            detail,
            bubbles: true,
            composed: true,
          },
        ),
      );

      this.showMessage(
        'Your review was published successfully.',
        'success',
      );
    } catch (
      error: unknown
    ) {
      if (
        error instanceof
        ReviewError
      ) {
        this.showMessage(
          error.message,
          'error',
        );
      } else {
        this.showMessage(
          'Unable to publish your review.',
          'error',
        );
      }
    } finally {
      this.isSubmitting = false;
    }
  }

  private handleReviewRemoveRequested(
    event: CustomEvent<
      ReviewRemoveRequestedDetail
    >,
  ): void {
    event.stopPropagation();

    if (!this.profile) {
      return;
    }

    try {
      reviewService.removeReview(
        this.profile.userId,
        event.detail.review.id,
      );

      this.refreshReviews();

      this.showMessage(
        'The review was deleted.',
        'success',
      );
    } catch (
      error: unknown
    ) {
      if (
        error instanceof
        ReviewError
      ) {
        this.showMessage(
          error.message,
          'error',
        );
      } else {
        this.showMessage(
          'Unable to delete the review.',
          'error',
        );
      }
    }
  }

  private showMessage(
    message: string,
    type: Exclude<
      MessageType,
      ''
    >,
  ): void {
    if (
      this.messageTimeoutId !==
      undefined
    ) {
      window.clearTimeout(
        this.messageTimeoutId,
      );
    }

    this.message =
      message;

    this.messageType =
      type;

    this.messageTimeoutId =
      window.setTimeout(
        () => {
          this.clearMessage();
        },
        4000,
      );
  }

  private clearMessage(): void {
    if (
      this.messageTimeoutId !==
      undefined
    ) {
      window.clearTimeout(
        this.messageTimeoutId,
      );

      this.messageTimeoutId =
        undefined;
    }

    this.message = '';
    this.messageType = '';
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'elan-reviews-page':
      ElanReviewsPage;
  }
}