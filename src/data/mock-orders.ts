import type {
  Order,
} from '../models/order.model';

export const MOCK_ORDERS: Order[] = [
  {
    id: 'order-elan-10458',
    orderNumber: 'EL-10458',
    userId: '',
    status: 'delivered',
    paymentStatus: 'paid',
    products: [
      {
        productId: 'product-101',
        name: 'Tailored Burgundy Blazer',
        imageUrl:
          'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=400&q=80',
        size: 'M',
        color: 'Burgundy',
        quantity: 1,
        unitPrice: 119.9,
      },
      {
        productId: 'product-102',
        name: 'Silk Neutral Scarf',
        imageUrl:
          'https://images.unsplash.com/photo-1601924994987-69e26d50dc26?auto=format&fit=crop&w=400&q=80',
        size: 'One size',
        color: 'Beige',
        quantity: 1,
        unitPrice: 45,
      },
    ],
    shippingAddress: {
      recipientName: 'ELAN Customer',
      phone: '',
      country: 'Palestine',
      city: 'Nablus',
      street: 'Main Street',
      building: '',
      postalCode: '',
    },
    pricing: {
      subtotal: 164.9,
      shipping: 0,
      discount: 0,
      tax: 0,
      total: 164.9,
      currency: 'USD',
    },
    createdAt: '2026-06-20T10:30:00.000Z',
    updatedAt: '2026-06-24T14:00:00.000Z',
    estimatedDeliveryDate:
      '2026-06-24T00:00:00.000Z',
  },
  {
    id: 'order-elan-10472',
    orderNumber: 'EL-10472',
    userId: '',
    status: 'shipped',
    paymentStatus: 'paid',
    products: [
      {
        productId: 'product-103',
        name: 'Classic Wide-Leg Trousers',
        imageUrl:
          'https://images.unsplash.com/photo-1594633313593-bab3825d0caf?auto=format&fit=crop&w=400&q=80',
        size: 'S',
        color: 'Black',
        quantity: 1,
        unitPrice: 78.5,
      },
    ],
    shippingAddress: {
      recipientName: 'ELAN Customer',
      phone: '',
      country: 'Palestine',
      city: 'Nablus',
      street: 'Main Street',
      building: '',
      postalCode: '',
    },
    pricing: {
      subtotal: 78.5,
      shipping: 6,
      discount: 10,
      tax: 0,
      total: 74.5,
      currency: 'USD',
    },
    createdAt: '2026-07-18T09:15:00.000Z',
    updatedAt: '2026-07-20T12:45:00.000Z',
    estimatedDeliveryDate:
      '2026-07-24T00:00:00.000Z',
  },
  {
    id: 'order-elan-10481',
    orderNumber: 'EL-10481',
    userId: '',
    status: 'processing',
    paymentStatus: 'paid',
    products: [
      {
        productId: 'product-104',
        name: 'Premium Leather Handbag',
        imageUrl:
          'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=400&q=80',
        size: 'Medium',
        color: 'Tan',
        quantity: 1,
        unitPrice: 149,
      },
      {
        productId: 'product-105',
        name: 'Minimal Gold Earrings',
        imageUrl:
          'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=400&q=80',
        size: 'One size',
        color: 'Gold',
        quantity: 1,
        unitPrice: 39,
      },
    ],
    shippingAddress: {
      recipientName: 'ELAN Customer',
      phone: '',
      country: 'Palestine',
      city: 'Nablus',
      street: 'Main Street',
      building: '',
      postalCode: '',
    },
    pricing: {
      subtotal: 188,
      shipping: 0,
      discount: 18.8,
      tax: 0,
      total: 169.2,
      currency: 'USD',
    },
    createdAt: '2026-07-28T16:20:00.000Z',
    updatedAt: '2026-07-29T09:00:00.000Z',
    estimatedDeliveryDate:
      '2026-08-05T00:00:00.000Z',
  },
  {
    id: 'order-elan-10391',
    orderNumber: 'EL-10391',
    userId: '',
    status: 'cancelled',
    paymentStatus: 'refunded',
    products: [
      {
        productId: 'product-106',
        name: 'Structured Midi Dress',
        imageUrl:
          'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=400&q=80',
        size: 'M',
        color: 'Black',
        quantity: 1,
        unitPrice: 98,
      },
    ],
    shippingAddress: {
      recipientName: 'ELAN Customer',
      phone: '',
      country: 'Palestine',
      city: 'Nablus',
      street: 'Main Street',
      building: '',
      postalCode: '',
    },
    pricing: {
      subtotal: 98,
      shipping: 5,
      discount: 0,
      tax: 0,
      total: 103,
      currency: 'USD',
    },
    createdAt: '2026-05-10T13:45:00.000Z',
    updatedAt: '2026-05-11T08:30:00.000Z',
    estimatedDeliveryDate:
      '2026-05-16T00:00:00.000Z',
  },
];