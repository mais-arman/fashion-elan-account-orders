export const ROUTES = {
  LOGIN: '/login',
  REGISTER: '/register',
  PROFILE: '/profile',
  EDIT_PROFILE: '/profile/edit',
  ORDERS: '/orders',
  ORDER_DETAILS: '/orders/:orderId',
  WISHLIST: '/wishlist',
  REVIEWS: '/reviews',
} as const;

export type AppRoute =
  (typeof ROUTES)[keyof typeof ROUTES];

export const PUBLIC_ROUTES:
  readonly AppRoute[] = [
    ROUTES.LOGIN,
    ROUTES.REGISTER,
  ];

export const PROTECTED_ROUTES:
  readonly AppRoute[] = [
    ROUTES.PROFILE,
    ROUTES.EDIT_PROFILE,
    ROUTES.ORDERS,
    ROUTES.ORDER_DETAILS,
    ROUTES.WISHLIST,
    ROUTES.REVIEWS,
  ];

export function isPublicRoute(
  route: AppRoute,
): boolean {
  return PUBLIC_ROUTES.includes(route);
}

export function isProtectedRoute(
  route: AppRoute,
): boolean {
  return PROTECTED_ROUTES.includes(route);
}