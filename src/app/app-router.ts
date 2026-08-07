import {
  APP_EVENTS,
} from '../events/event-names';

import type {
  NavigateDetail,
} from '../events/event-types';

import type {
  AppRoute,
} from './routes';

import {
  ROUTES,
} from './routes';

const STATIC_ROUTES = new Set<string>([
  ROUTES.LOGIN,
  ROUTES.REGISTER,
  ROUTES.PROFILE,
  ROUTES.EDIT_PROFILE,
  ROUTES.ORDERS,
  ROUTES.WISHLIST,
  ROUTES.REVIEWS,
]);

const ACCOUNT_PREFIX = '/account';

export function resolveRoute(
  pathname: string,
): AppRoute {
  const cleanPath =
    normalizePath(pathname);

  const routeWithoutPrefix =
    removeAccountPrefix(cleanPath);

  if (
    STATIC_ROUTES.has(
      routeWithoutPrefix,
    )
  ) {
    return routeWithoutPrefix as AppRoute;
  }

  if (
    isOrderDetailsPath(
      routeWithoutPrefix,
    )
  ) {
    return ROUTES.ORDER_DETAILS;
  }

  if (
    cleanPath === '/' ||
    cleanPath === ACCOUNT_PREFIX
  ) {
    return ROUTES.PROFILE;
  }

  return ROUTES.PROFILE;
}

export function requestNavigation(
  requestedPath: string,
  replace = false,
): void {
  const normalizedRequestedPath =
    normalizePath(requestedPath);

  const detail: NavigateDetail = {
    path: normalizedRequestedPath,
    replace,
    source: 'elan-account',
  };

  const shouldNavigateLocally =
    window.dispatchEvent(
      new CustomEvent<NavigateDetail>(
        APP_EVENTS.NAVIGATE,
        {
          detail,
          bubbles: true,
          composed: true,
          cancelable: true,
        },
      ),
    );

  /*
   * If a Shell application is listening to
   * elan:navigate it calls preventDefault().
   *
   * In that case the Account microfrontend
   * must not read or modify browser history.
   */
  if (!shouldNavigateLocally) {
    return;
  }

  /*
   * No Shell handled the request.
   *
   * We are running as the standalone
   * application, so local browser navigation
   * is allowed.
   */
  const destinationPath =
    resolveStandaloneDestinationPath(
      normalizedRequestedPath,
    );

  const currentPath =
    normalizePath(
      window.location.pathname,
    );

  const nextPath =
    normalizePath(destinationPath);

  if (currentPath === nextPath) {
    window.dispatchEvent(
      new PopStateEvent('popstate'),
    );

    return;
  }

  if (replace) {
    window.history.replaceState(
      {},
      '',
      destinationPath,
    );
  } else {
    window.history.pushState(
      {},
      '',
      destinationPath,
    );
  }

  window.dispatchEvent(
    new PopStateEvent('popstate'),
  );
}

export function getOrderIdFromPath(
  pathname: string,
): string | null {
  const cleanPath =
    normalizePath(pathname);

  const routeWithoutPrefix =
    removeAccountPrefix(cleanPath);

  if (
    !isOrderDetailsPath(
      routeWithoutPrefix,
    )
  ) {
    return null;
  }

  const orderId =
    routeWithoutPrefix.slice(
      '/orders/'.length,
    );

  if (!orderId) {
    return null;
  }

  try {
    return decodeURIComponent(
      orderId,
    );
  } catch {
    return orderId;
  }
}

export function isAccountShellPath(
  pathname: string,
): boolean {
  const cleanPath =
    normalizePath(pathname);

  if (
    cleanPath ===
      ACCOUNT_PREFIX ||
    cleanPath.startsWith(
      `${ACCOUNT_PREFIX}/`,
    )
  ) {
    return true;
  }

  return (
    cleanPath === ROUTES.LOGIN ||
    cleanPath ===
      ROUTES.REGISTER ||
    cleanPath ===
      ROUTES.PROFILE ||
    cleanPath ===
      ROUTES.EDIT_PROFILE ||
    cleanPath ===
      ROUTES.ORDERS ||
    cleanPath ===
      ROUTES.WISHLIST ||
    cleanPath ===
      ROUTES.REVIEWS ||
    isOrderDetailsPath(cleanPath)
  );
}

export function getAccountBasePath(
  pathname: string,
): string {
  const cleanPath =
    normalizePath(pathname);

  return (
    cleanPath === ACCOUNT_PREFIX ||
    cleanPath.startsWith(
      `${ACCOUNT_PREFIX}/`,
    )
  )
    ? ACCOUNT_PREFIX
    : '';
}

function isOrderDetailsPath(
  pathname: string,
): boolean {
  if (
    !pathname.startsWith(
      '/orders/',
    )
  ) {
    return false;
  }

  const orderId =
    pathname.slice(
      '/orders/'.length,
    );

  return (
    orderId.length > 0 &&
    !orderId.includes('/')
  );
}

function resolveStandaloneDestinationPath(
  requestedPath: string,
): string {
  const normalizedRequestedPath =
    normalizePath(requestedPath);

  if (
    normalizedRequestedPath ===
      ACCOUNT_PREFIX ||
    normalizedRequestedPath.startsWith(
      `${ACCOUNT_PREFIX}/`,
    )
  ) {
    return normalizedRequestedPath;
  }

  const routeWithoutPrefix =
    removeAccountPrefix(
      normalizedRequestedPath,
    );

  const currentPath =
    normalizePath(
      window.location.pathname,
    );

  const currentlyUsesAccountPrefix =
    currentPath ===
      ACCOUNT_PREFIX ||
    currentPath.startsWith(
      `${ACCOUNT_PREFIX}/`,
    );

  if (
    currentlyUsesAccountPrefix
  ) {
    return `${ACCOUNT_PREFIX}${routeWithoutPrefix}`;
  }

  return routeWithoutPrefix;
}

function removeAccountPrefix(
  pathname: string,
): string {
  if (
    pathname === ACCOUNT_PREFIX
  ) {
    return '/';
  }

  if (
    pathname.startsWith(
      `${ACCOUNT_PREFIX}/`,
    )
  ) {
    return pathname.slice(
      ACCOUNT_PREFIX.length,
    );
  }

  return pathname;
}

function normalizePath(
  pathname: string,
): string {
  if (
    !pathname ||
    pathname === '/'
  ) {
    return '/';
  }

  const withoutQuery =
    pathname.split('?')[0] ??
    pathname;

  const withoutHash =
    withoutQuery.split('#')[0] ??
    withoutQuery;

  const pathWithLeadingSlash =
    withoutHash.startsWith('/')
      ? withoutHash
      : `/${withoutHash}`;

  if (
    pathWithLeadingSlash.length >
      1 &&
    pathWithLeadingSlash.endsWith(
      '/',
    )
  ) {
    return pathWithLeadingSlash.slice(
      0,
      -1,
    );
  }

  return pathWithLeadingSlash;
}