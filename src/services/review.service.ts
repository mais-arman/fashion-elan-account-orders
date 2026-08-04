import {
  MOCK_REVIEWS,
} from '../data/mock-reviews';

import type {
  Review,
  ReviewInput,
  ReviewSummary,
} from '../models/review.model';

const REVIEW_STORAGE_PREFIX =
  'elan:reviews:';

export type ReviewErrorCode =
  | 'INVALID_REVIEW'
  | 'REVIEW_ALREADY_EXISTS'
  | 'REVIEW_NOT_FOUND'
  | 'STORAGE_ERROR';

export class ReviewError extends Error {
  readonly code: ReviewErrorCode;

  constructor(
    message: string,
    code: ReviewErrorCode,
  ) {
    super(message);

    this.name = 'ReviewError';
    this.code = code;
  }
}

export interface ReviewServiceContract {
  getReviews(
    userId: string,
  ): Review[];

  addReview(
    input: ReviewInput,
  ): Review;

  removeReview(
    userId: string,
    reviewId: string,
  ): Review;

  hasReviewedProduct(
    userId: string,
    orderId: string,
    productId: string,
  ): boolean;

  getSummary(
    reviews: Review[],
  ): ReviewSummary;
}

export class LocalReviewService
  implements ReviewServiceContract
{
  getReviews(
    userId: string,
  ): Review[] {
    const normalizedUserId =
      userId.trim();

    if (!normalizedUserId) {
      return [];
    }

    const storageKey =
      this.getStorageKey(
        normalizedUserId,
      );

    try {
      const storedValue =
        localStorage.getItem(
          storageKey,
        );

      if (!storedValue) {
        const initialReviews =
          MOCK_REVIEWS
            .filter(
              (review) =>
                review.userId ===
                normalizedUserId,
            )
            .map(
              (review) => ({
                ...review,
              }),
            );

        this.writeReviews(
          normalizedUserId,
          initialReviews,
        );

        return initialReviews;
      }

      const parsedValue: unknown =
        JSON.parse(
          storedValue,
        );

      if (
        !Array.isArray(
          parsedValue,
        )
      ) {
        this.writeReviews(
          normalizedUserId,
          [],
        );

        return [];
      }

      return parsedValue
        .filter(
          (
            review,
          ): review is Review =>
            this.isValidStoredReview(
              review,
            ),
        )
        .sort(
          (
            firstReview,
            secondReview,
          ) =>
            new Date(
              secondReview.createdAt,
            ).getTime() -
            new Date(
              firstReview.createdAt,
            ).getTime(),
        );
    } catch (
      error: unknown
    ) {
      if (
        error instanceof
        ReviewError
      ) {
        throw error;
      }

      throw new ReviewError(
        'Unable to load your reviews.',
        'STORAGE_ERROR',
      );
    }
  }

  addReview(
    input: ReviewInput,
  ): Review {
    const normalizedInput =
      this.normalizeInput(
        input,
      );

    const reviews =
      this.getReviews(
        normalizedInput.userId,
      );

    const alreadyExists =
      reviews.some(
        (review) =>
          review.orderId ===
            normalizedInput.orderId &&
          review.productId ===
            normalizedInput.productId,
      );

    if (alreadyExists) {
      throw new ReviewError(
        'You already reviewed this product from this order.',
        'REVIEW_ALREADY_EXISTS',
      );
    }

    const now =
      new Date().toISOString();

    const newReview: Review = {
      ...normalizedInput,

      id: this.createId(),

      status: 'published',

      createdAt: now,
      updatedAt: now,
    };

    this.writeReviews(
      normalizedInput.userId,
      [
        newReview,
        ...reviews,
      ],
    );

    return newReview;
  }

  removeReview(
    userId: string,
    reviewId: string,
  ): Review {
    const reviews =
      this.getReviews(
        userId,
      );

    const reviewToRemove =
      reviews.find(
        (review) =>
          review.id ===
          reviewId,
      );

    if (!reviewToRemove) {
      throw new ReviewError(
        'The selected review could not be found.',
        'REVIEW_NOT_FOUND',
      );
    }

    const updatedReviews =
      reviews.filter(
        (review) =>
          review.id !==
          reviewId,
      );

    this.writeReviews(
      userId,
      updatedReviews,
    );

    return reviewToRemove;
  }

  hasReviewedProduct(
    userId: string,
    orderId: string,
    productId: string,
  ): boolean {
    return this
      .getReviews(userId)
      .some(
        (review) =>
          review.orderId ===
            orderId &&
          review.productId ===
            productId,
      );
  }

  getSummary(
    reviews: Review[],
  ): ReviewSummary {
    if (
      reviews.length === 0
    ) {
      return {
        totalReviews: 0,
        averageRating: 0,
        fiveStarReviews: 0,
      };
    }

    const ratingTotal =
      reviews.reduce(
        (
          total,
          review,
        ) =>
          total +
          review.rating,
        0,
      );

    return {
      totalReviews:
        reviews.length,

      averageRating:
        Math.round(
          (
            ratingTotal /
            reviews.length
          ) *
            10,
        ) / 10,

      fiveStarReviews:
        reviews.filter(
          (review) =>
            review.rating === 5,
        ).length,
    };
  }

  private normalizeInput(
    input: ReviewInput,
  ): ReviewInput {
    const normalized:
      ReviewInput = {
      userId:
        input.userId.trim(),

      reviewerName:
        input.reviewerName.trim(),

      orderId:
        input.orderId.trim(),

      orderNumber:
        input.orderNumber.trim(),

      productId:
        input.productId.trim(),

      productName:
        input.productName.trim(),

      productImageUrl:
        input.productImageUrl.trim(),

      rating:
        input.rating,

      title:
        input.title.trim(),

      comment:
        input.comment.trim(),
    };

    if (
      !normalized.userId ||
      !normalized.orderId ||
      !normalized.orderNumber ||
      !normalized.productId ||
      !normalized.productName
    ) {
      throw new ReviewError(
        'The review product information is incomplete.',
        'INVALID_REVIEW',
      );
    }

    if (
      !Number.isInteger(
        normalized.rating,
      ) ||
      normalized.rating < 1 ||
      normalized.rating > 5
    ) {
      throw new ReviewError(
        'Choose a rating from 1 to 5 stars.',
        'INVALID_REVIEW',
      );
    }

    if (
      normalized.title.length <
      3
    ) {
      throw new ReviewError(
        'Review title must contain at least 3 characters.',
        'INVALID_REVIEW',
      );
    }

    if (
      normalized.title.length >
      80
    ) {
      throw new ReviewError(
        'Review title cannot exceed 80 characters.',
        'INVALID_REVIEW',
      );
    }

    if (
      normalized.comment.length <
      10
    ) {
      throw new ReviewError(
        'Review comment must contain at least 10 characters.',
        'INVALID_REVIEW',
      );
    }

    if (
      normalized.comment.length >
      500
    ) {
      throw new ReviewError(
        'Review comment cannot exceed 500 characters.',
        'INVALID_REVIEW',
      );
    }

    return normalized;
  }

  private writeReviews(
    userId: string,
    reviews: Review[],
  ): void {
    try {
      localStorage.setItem(
        this.getStorageKey(
          userId,
        ),
        JSON.stringify(
          reviews,
        ),
      );
    } catch (
      error: unknown
    ) {
      console.error(
        'Failed to save reviews.',
        error,
      );

      throw new ReviewError(
        'Unable to save your reviews.',
        'STORAGE_ERROR',
      );
    }
  }

  private getStorageKey(
    userId: string,
  ): string {
    return `${REVIEW_STORAGE_PREFIX}${userId.trim()}`;
  }

  private createId(): string {
    if (
      typeof crypto !==
        'undefined' &&
      typeof crypto.randomUUID ===
        'function'
    ) {
      return crypto.randomUUID();
    }

    return `review-${Date.now()}-${Math.random()
      .toString(16)
      .slice(2)}`;
  }

  private isValidStoredReview(
    value: unknown,
  ): value is Review {
    if (
      !value ||
      typeof value !==
        'object'
    ) {
      return false;
    }

    const review =
      value as Partial<Review>;

    return (
      typeof review.id ===
        'string' &&
      typeof review.userId ===
        'string' &&
      typeof review.orderId ===
        'string' &&
      typeof review.orderNumber ===
        'string' &&
      typeof review.productId ===
        'string' &&
      typeof review.productName ===
        'string' &&
      typeof review.productImageUrl ===
        'string' &&
      typeof review.rating ===
        'number' &&
      review.rating >= 1 &&
      review.rating <= 5 &&
      typeof review.title ===
        'string' &&
      typeof review.comment ===
        'string' &&
      review.status ===
        'published' &&
      typeof review.createdAt ===
        'string' &&
      typeof review.updatedAt ===
        'string'
    );
  }
}

export const reviewService =
  new LocalReviewService();