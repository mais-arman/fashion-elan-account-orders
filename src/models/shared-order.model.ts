import type {
  OrderStatus,
  PaymentStatus,
} from './order.model';

export const SHARED_ORDER_STORAGE_KEY =
  'elan:shared-orders:v1';

export interface SharedOrderProduct {
  productId: string;
  name: string;
  imageUrl: string;
  unitPrice: number;
  quantity: number;
  selectedColor?: string;
  selectedSize?: string;
}

export interface SharedOrderShippingAddress {
  recipientName: string;
  phone?: string;
  country: string;
  city: string;
  street: string;
  building?: string;
  postalCode?: string;
}

export interface SharedOrderPricing {
  subtotal: number;
  shipping: number;
  discount: number;
  tax: number;
  total: number;
  currency: string;
}

export interface SharedOrderSnapshot {
  orderId: string;
  status?: OrderStatus;
  paymentStatus?: PaymentStatus;
  products: SharedOrderProduct[];
  shippingAddress:
    SharedOrderShippingAddress;
  pricing: SharedOrderPricing;
  placedAt: string;
  estimatedDeliveryDate?: string;
}

export interface SharedOrderStore {
  version: 1;
  orders: SharedOrderSnapshot[];
}