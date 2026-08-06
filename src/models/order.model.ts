export type OrderStatus =
  | 'pending'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled'
  | 'refunded';

export type PaymentStatus =
  | 'pending'
  | 'paid'
  | 'failed'
  | 'refunded';

export interface OrderProduct {
  productId: string;
  name: string;
  imageUrl: string;
  size: string;
  color: string;
  quantity: number;
  unitPrice: number;
}

export interface OrderShippingAddress {
  recipientName: string;
  phone: string;
  country: string;
  city: string;
  street: string;
  building: string;
  postalCode: string;
}

export interface OrderPriceSummary {
  subtotal: number;
  shipping: number;
  discount: number;
  tax: number;
  total: number;
  currency: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  products: OrderProduct[];
  shippingAddress: OrderShippingAddress;
  pricing: OrderPriceSummary;
  createdAt: string;
  updatedAt: string;
  estimatedDeliveryDate: string;
}

export type OrderInput = Omit<
  Order,
  | 'id'
  | 'userId'
  | 'createdAt'
  | 'updatedAt'
>;

export type OrderFilterStatus =
  | 'all'
  | OrderStatus;