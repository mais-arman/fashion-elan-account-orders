import {
  MOCK_ORDERS,
} from '../data/mock-orders';

import type {
  Order,
  OrderInput,
  OrderStatus,
} from '../models/order.model';

import {
  authService,
} from './auth.service';

type AuthUserRecord = {
  id?: string;
  userId?: string;
  email?: string;
};

type AuthServiceReader = {
  getCurrentUser?: () =>
    | AuthUserRecord
    | null;

  currentUser?: AuthUserRecord | null;
};

export type OrderErrorCode =
  | 'NOT_AUTHENTICATED'
  | 'ORDER_NOT_FOUND'
  | 'INVALID_ORDER'
  | 'STORAGE_ERROR';

export class OrderError extends Error {
  readonly code: OrderErrorCode;

  constructor(
    message: string,
    code: OrderErrorCode,
  ) {
    super(message);

    this.name = 'OrderError';
    this.code = code;
  }
}

export interface OrderServiceContract {
  getOrders(): Order[];

  getOrderById(
    orderId: string,
  ): Order | null;

  addOrder(
    input: OrderInput | Order,
  ): Order;

  updateOrderStatus(
    orderId: string,
    status: OrderStatus,
  ): Order;

  clearOrders(): void;
}

const ORDER_STORAGE_PREFIX =
  'elan:orders:';

export class LocalOrderService
  implements OrderServiceContract
{
  getOrders(): Order[] {
    const userId =
      this.getAuthenticatedUserId();

    const storageKey =
      this.getStorageKey(userId);

    try {
      const storedOrders =
        localStorage.getItem(storageKey);

      if (!storedOrders) {
        const seededOrders =
          this.createSeedOrders(userId);

        this.writeOrders(
          userId,
          seededOrders,
        );

        return seededOrders;
      }

      const parsedOrders =
        JSON.parse(storedOrders) as Order[];

      if (!Array.isArray(parsedOrders)) {
        throw new OrderError(
          'Stored orders are invalid.',
          'STORAGE_ERROR',
        );
      }

      return [...parsedOrders].sort(
        (firstOrder, secondOrder) =>
          new Date(
            secondOrder.createdAt,
          ).getTime() -
          new Date(
            firstOrder.createdAt,
          ).getTime(),
      );
    } catch (error: unknown) {
      if (error instanceof OrderError) {
        throw error;
      }

      throw new OrderError(
        'Unable to load your orders.',
        'STORAGE_ERROR',
      );
    }
  }

  getOrderById(
    orderId: string,
  ): Order | null {
    return (
      this.getOrders().find(
        (order) =>
          order.id === orderId ||
          order.orderNumber === orderId,
      ) ?? null
    );
  }

  addOrder(
    input: OrderInput | Order,
  ): Order {
    const userId =
      this.getAuthenticatedUserId();

    const currentOrders =
      this.getOrders();

    const now =
      new Date().toISOString();

    const order = this.isExistingOrder(
      input,
    )
      ? {
          ...input,
          userId,
          updatedAt: now,
        }
      : {
          ...input,
          id: crypto.randomUUID(),
          userId,
          createdAt: now,
          updatedAt: now,
        };

    this.validateOrder(order);

    const duplicateIndex =
      currentOrders.findIndex(
        (currentOrder) =>
          currentOrder.id === order.id ||
          currentOrder.orderNumber ===
            order.orderNumber,
      );

    const updatedOrders =
      duplicateIndex >= 0
        ? currentOrders.map(
            (currentOrder, index) =>
              index === duplicateIndex
                ? order
                : currentOrder,
          )
        : [order, ...currentOrders];

    this.writeOrders(
      userId,
      updatedOrders,
    );

    return order;
  }

  updateOrderStatus(
    orderId: string,
    status: OrderStatus,
  ): Order {
    const userId =
      this.getAuthenticatedUserId();

    const orders = this.getOrders();

    const order =
      orders.find(
        (currentOrder) =>
          currentOrder.id === orderId,
      );

    if (!order) {
      throw new OrderError(
        'The selected order could not be found.',
        'ORDER_NOT_FOUND',
      );
    }

    const updatedOrder: Order = {
      ...order,
      status,
      updatedAt:
        new Date().toISOString(),
    };

    const updatedOrders =
      orders.map((currentOrder) =>
        currentOrder.id === orderId
          ? updatedOrder
          : currentOrder,
      );

    this.writeOrders(
      userId,
      updatedOrders,
    );

    return updatedOrder;
  }

  clearOrders(): void {
    const userId =
      this.getAuthenticatedUserId();

    try {
      localStorage.setItem(
        this.getStorageKey(userId),
        JSON.stringify([]),
      );
    } catch (error: unknown) {
      throw new OrderError(
        'Unable to clear your orders.',
        'STORAGE_ERROR',
      );
    }
  }

  private getAuthenticatedUserId(): string {
    const service =
      authService as unknown as
        AuthServiceReader;

    const user =
      typeof service.getCurrentUser ===
      'function'
        ? service.getCurrentUser()
        : service.currentUser ?? null;

    if (!user) {
      throw new OrderError(
        'You must be signed in to access orders.',
        'NOT_AUTHENTICATED',
      );
    }

    const userId =
      user.id?.trim() ||
      user.userId?.trim() ||
      user.email?.trim().toLowerCase();

    if (!userId) {
      throw new OrderError(
        'The current user has no identifier.',
        'INVALID_ORDER',
      );
    }

    return userId;
  }

  private getStorageKey(
    userId: string,
  ): string {
    return `${ORDER_STORAGE_PREFIX}${userId}`;
  }

  private createSeedOrders(
    userId: string,
  ): Order[] {
    return MOCK_ORDERS.map((order) => ({
      ...order,
      userId,
      products: order.products.map(
        (product) => ({
          ...product,
        }),
      ),
      shippingAddress: {
        ...order.shippingAddress,
      },
      pricing: {
        ...order.pricing,
      },
    }));
  }

  private writeOrders(
    userId: string,
    orders: Order[],
  ): void {
    try {
      localStorage.setItem(
        this.getStorageKey(userId),
        JSON.stringify(orders),
      );
    } catch (error: unknown) {
      throw new OrderError(
        'Unable to save your orders.',
        'STORAGE_ERROR',
      );
    }
  }

  private validateOrder(
    order: Order,
  ): void {
    if (!order.orderNumber.trim()) {
      throw new OrderError(
        'Order number is required.',
        'INVALID_ORDER',
      );
    }

    if (!order.products.length) {
      throw new OrderError(
        'An order must contain at least one product.',
        'INVALID_ORDER',
      );
    }

    if (
      !Number.isFinite(
        order.pricing.total,
      ) ||
      order.pricing.total < 0
    ) {
      throw new OrderError(
        'Order total is invalid.',
        'INVALID_ORDER',
      );
    }
  }

  private isExistingOrder(
    input: OrderInput | Order,
  ): input is Order {
    return (
      'id' in input &&
      'createdAt' in input &&
      'updatedAt' in input
    );
  }
}

export const orderService =
  new LocalOrderService();