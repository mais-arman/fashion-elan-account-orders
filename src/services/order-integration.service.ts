import type {
  Order,
  OrderProduct,
  OrderShippingAddress,
} from '../models/order.model';

import {
  SHARED_ORDER_STORAGE_KEY,
} from '../models/shared-order.model';

import type {
  SharedOrderSnapshot,
  SharedOrderStore,
} from '../models/shared-order.model';

import type {
  OrderCompletedDetail,
} from '../events/event-types';

import {
  orderService,
} from './order.service';

export type OrderIntegrationErrorCode =
  | 'INVALID_EVENT'
  | 'SHARED_STORE_NOT_FOUND'
  | 'INVALID_SHARED_STORE'
  | 'ORDER_SNAPSHOT_NOT_FOUND'
  | 'ORDER_DATA_MISMATCH';

export class OrderIntegrationError
  extends Error
{
  readonly code:
    OrderIntegrationErrorCode;

  constructor(
    message: string,
    code: OrderIntegrationErrorCode,
  ) {
    super(message);

    this.name =
      'OrderIntegrationError';

    this.code = code;
  }
}

export interface ImportedOrderResult {
  status: 'created' | 'duplicate';
  order: Order;
  orders: Order[];
}

export interface OrderIntegrationServiceContract {
  importCompletedOrder(
    detail: OrderCompletedDetail,
  ): ImportedOrderResult;
}

export class LocalOrderIntegrationService
  implements
    OrderIntegrationServiceContract
{
  importCompletedOrder(
    detail: OrderCompletedDetail,
  ): ImportedOrderResult {
    this.validateCompletedEvent(detail);

    const existingOrder =
      orderService.getOrderById(
        detail.orderId,
      );

    if (existingOrder) {
      return {
        status: 'duplicate',
        order: existingOrder,
        orders:
          orderService.getOrders(),
      };
    }

    const snapshot =
      this.findSharedOrderSnapshot(
        detail.orderId,
      );

    this.validateSnapshotMatchesEvent(
      snapshot,
      detail,
    );

    const mappedOrder =
      this.mapSharedOrder(snapshot);

    const createdOrder =
      orderService.addOrder(
        mappedOrder,
      );

    return {
      status: 'created',
      order: createdOrder,
      orders: orderService.getOrders(),
    };
  }

  private findSharedOrderSnapshot(
    orderId: string,
  ): SharedOrderSnapshot {
    const store =
      this.readSharedOrderStore();

    const snapshot =
      store.orders.find(
        (order) =>
          order.orderId === orderId,
      );

    if (!snapshot) {
      throw new OrderIntegrationError(
        `The shared order ${orderId} could not be found.`,
        'ORDER_SNAPSHOT_NOT_FOUND',
      );
    }

    this.validateSharedOrderSnapshot(
      snapshot,
    );

    return snapshot;
  }

  private readSharedOrderStore():
    SharedOrderStore {
    let storedValue: string | null;

    try {
      storedValue =
        localStorage.getItem(
          SHARED_ORDER_STORAGE_KEY,
        );
    } catch {
      throw new OrderIntegrationError(
        'Unable to access the shared order store.',
        'INVALID_SHARED_STORE',
      );
    }

    if (!storedValue) {
      throw new OrderIntegrationError(
        'The shared order store does not exist yet.',
        'SHARED_STORE_NOT_FOUND',
      );
    }

    let parsedValue: unknown;

    try {
      parsedValue =
        JSON.parse(storedValue);
    } catch {
      throw new OrderIntegrationError(
        'The shared order store contains invalid JSON.',
        'INVALID_SHARED_STORE',
      );
    }

    if (
      !this.isRecord(parsedValue) ||
      parsedValue.version !== 1 ||
      !Array.isArray(
        parsedValue.orders,
      )
    ) {
      throw new OrderIntegrationError(
        'The shared order store has an invalid structure.',
        'INVALID_SHARED_STORE',
      );
    }

    return {
      version: 1,
      orders:
        parsedValue.orders as
          SharedOrderSnapshot[],
    };
  }

  private validateCompletedEvent(
    detail: OrderCompletedDetail,
  ): void {
    if (
      !detail ||
      detail.source !==
        'elan-cart-checkout' ||
      !this.isNonEmptyString(
        detail.orderId,
      ) ||
      !this.isNonNegativeNumber(
        detail.total,
      ) ||
      !Number.isInteger(
        detail.itemCount,
      ) ||
      detail.itemCount < 1 ||
      !this.isNonEmptyString(
        detail.currency,
      ) ||
      !this.isValidDateString(
        detail.placedAt,
      )
    ) {
      throw new OrderIntegrationError(
        'The completed order event is invalid.',
        'INVALID_EVENT',
      );
    }
  }

  private validateSharedOrderSnapshot(
    snapshot: SharedOrderSnapshot,
  ): void {
    if (
      !snapshot ||
      !this.isNonEmptyString(
        snapshot.orderId,
      ) ||
      !this.isValidDateString(
        snapshot.placedAt,
      ) ||
      !Array.isArray(
        snapshot.products,
      ) ||
      snapshot.products.length === 0
    ) {
      throw new OrderIntegrationError(
        'The shared order snapshot is invalid.',
        'INVALID_SHARED_STORE',
      );
    }

    const productsAreValid =
      snapshot.products.every(
        (product) =>
          this.isNonEmptyString(
            product.productId,
          ) &&
          this.isNonEmptyString(
            product.name,
          ) &&
          this.isNonEmptyString(
            product.imageUrl,
          ) &&
          this.isNonNegativeNumber(
            product.unitPrice,
          ) &&
          Number.isInteger(
            product.quantity,
          ) &&
          product.quantity > 0,
      );

    if (!productsAreValid) {
      throw new OrderIntegrationError(
        'One or more shared order products are invalid.',
        'INVALID_SHARED_STORE',
      );
    }

    const address =
      snapshot.shippingAddress;

    if (
      !address ||
      !this.isNonEmptyString(
        address.recipientName,
      ) ||
      !this.isNonEmptyString(
        address.country,
      ) ||
      !this.isNonEmptyString(
        address.city,
      ) ||
      !this.isNonEmptyString(
        address.street,
      )
    ) {
      throw new OrderIntegrationError(
        'The shared shipping address is invalid.',
        'INVALID_SHARED_STORE',
      );
    }

    const pricing =
      snapshot.pricing;

    if (
      !pricing ||
      !this.isNonNegativeNumber(
        pricing.subtotal,
      ) ||
      !this.isNonNegativeNumber(
        pricing.shipping,
      ) ||
      !this.isNonNegativeNumber(
        pricing.discount,
      ) ||
      !this.isNonNegativeNumber(
        pricing.tax,
      ) ||
      !this.isNonNegativeNumber(
        pricing.total,
      ) ||
      !this.isNonEmptyString(
        pricing.currency,
      )
    ) {
      throw new OrderIntegrationError(
        'The shared order pricing is invalid.',
        'INVALID_SHARED_STORE',
      );
    }
  }

  private validateSnapshotMatchesEvent(
    snapshot: SharedOrderSnapshot,
    detail: OrderCompletedDetail,
  ): void {
    const snapshotItemCount =
      snapshot.products.reduce(
        (total, product) =>
          total + product.quantity,
        0,
      );

    const totalsMatch =
      Math.abs(
        snapshot.pricing.total -
          detail.total,
      ) < 0.01;

    const currenciesMatch =
      snapshot.pricing.currency
        .trim()
        .toUpperCase() ===
      detail.currency
        .trim()
        .toUpperCase();

    if (
      snapshot.orderId !==
        detail.orderId ||
      snapshotItemCount !==
        detail.itemCount ||
      !totalsMatch ||
      !currenciesMatch
    ) {
      throw new OrderIntegrationError(
        'The shared order does not match the completed order event.',
        'ORDER_DATA_MISMATCH',
      );
    }
  }

  private mapSharedOrder(
    snapshot: SharedOrderSnapshot,
  ): Order {
    const products:
      OrderProduct[] =
      snapshot.products.map(
        (product) => ({
          productId:
            product.productId,
          name: product.name,
          imageUrl:
            product.imageUrl,
          size:
            product.selectedSize
              ?.trim() || 'N/A',
          color:
            product.selectedColor
              ?.trim() || 'N/A',
          quantity:
            product.quantity,
          unitPrice:
            product.unitPrice,
        }),
      );

    const shippingAddress:
      OrderShippingAddress = {
      recipientName:
        snapshot.shippingAddress
          .recipientName,
      phone:
        snapshot.shippingAddress
          .phone?.trim() || '',
      country:
        snapshot.shippingAddress
          .country,
      city:
        snapshot.shippingAddress.city,
      street:
        snapshot.shippingAddress
          .street,
      building:
        snapshot.shippingAddress
          .building?.trim() || '',
      postalCode:
        snapshot.shippingAddress
          .postalCode?.trim() || '',
    };

    const createdAt =
      snapshot.placedAt;

    return {
      id: snapshot.orderId,
      orderNumber:
        snapshot.orderId,
      userId: '',
      status:
        snapshot.status ??
        'processing',
      paymentStatus:
        snapshot.paymentStatus ??
        'paid',
      products,
      shippingAddress,
      pricing: {
        subtotal:
          snapshot.pricing.subtotal,
        shipping:
          snapshot.pricing.shipping,
        discount:
          snapshot.pricing.discount,
        tax: snapshot.pricing.tax,
        total:
          snapshot.pricing.total,
        currency:
          snapshot.pricing.currency,
      },
      createdAt,
      updatedAt: createdAt,
      estimatedDeliveryDate:
        this.resolveEstimatedDeliveryDate(
          snapshot,
        ),
    };
  }

  private resolveEstimatedDeliveryDate(
    snapshot: SharedOrderSnapshot,
  ): string {
    if (
      snapshot.estimatedDeliveryDate &&
      this.isValidDateString(
        snapshot.estimatedDeliveryDate,
      )
    ) {
      return (
        snapshot
          .estimatedDeliveryDate
      );
    }

    const estimatedDate =
      new Date(snapshot.placedAt);

    estimatedDate.setDate(
      estimatedDate.getDate() + 7,
    );

    return estimatedDate.toISOString();
  }

  private isRecord(
    value: unknown,
  ): value is Record<string, unknown> {
    return (
      typeof value === 'object' &&
      value !== null &&
      !Array.isArray(value)
    );
  }

  private isNonEmptyString(
    value: unknown,
  ): value is string {
    return (
      typeof value === 'string' &&
      value.trim().length > 0
    );
  }

  private isNonNegativeNumber(
    value: unknown,
  ): value is number {
    return (
      typeof value === 'number' &&
      Number.isFinite(value) &&
      value >= 0
    );
  }

  private isValidDateString(
    value: unknown,
  ): value is string {
    return (
      typeof value === 'string' &&
      value.trim().length > 0 &&
      !Number.isNaN(
        new Date(value).getTime(),
      )
    );
  }
}

export const orderIntegrationService =
  new LocalOrderIntegrationService();