import { APP_EVENTS } from '../events/event-names';
import type { NavigateDetail } from '../events/event-types';
import type { AppRoute } from './routes';
import { ROUTES } from './routes';

const VALID_ROUTES = new Set<string>(
  Object.values(ROUTES),
);

const ACCOUNT_PREFIX = '/account';

export function resolveRoute(
  pathname: string,
): AppRoute {
  const cleanPath = normalizePath(pathname);

  const routeWithoutPrefix =
    removeAccountPrefix(cleanPath);

  if (VALID_ROUTES.has(routeWithoutPrefix)) {
    return routeWithoutPrefix as AppRoute;
  }

  if (
    cleanPath === '/' ||
    cleanPath === ACCOUNT_PREFIX
  ) {
    return ROUTES.LOGIN;
  }

  return ROUTES.LOGIN;
}

export function requestNavigation(
  requestedPath: string,
  replace = false,
): void {
  const destinationPath =
    resolveDestinationPath(requestedPath);

  const detail: NavigateDetail = {
    path: destinationPath,
    replace,
  };

  const shouldNavigateLocally =
    window.dispatchEvent(
      new CustomEvent<NavigateDetail>(
        APP_EVENTS.NAVIGATE,
        {
          detail,
          cancelable: true,
        },
      ),
    );

  if (!shouldNavigateLocally) {
    return;
  }

  const currentPath = normalizePath(
    window.location.pathname,
  );

  const nextPath = normalizePath(
    destinationPath,
  );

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

function resolveDestinationPath(
  requestedPath: string,
): string {
  const normalizedRequestedPath =
    normalizePath(requestedPath);

  if (
    normalizedRequestedPath === ACCOUNT_PREFIX ||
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

  const currentlyUsesAccountPrefix =
    window.location.pathname ===
      ACCOUNT_PREFIX ||
    window.location.pathname.startsWith(
      `${ACCOUNT_PREFIX}/`,
    );

  if (currentlyUsesAccountPrefix) {
    return `${ACCOUNT_PREFIX}${routeWithoutPrefix}`;
  }

  return routeWithoutPrefix;
}

function removeAccountPrefix(
  pathname: string,
): string {
  if (pathname === ACCOUNT_PREFIX) {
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
  if (!pathname || pathname === '/') {
    return '/';
  }

  const withoutQuery =
    pathname.split('?')[0] ?? pathname;

  const withoutHash =
    withoutQuery.split('#')[0] ??
    withoutQuery;

  const pathWithLeadingSlash =
    withoutHash.startsWith('/')
      ? withoutHash
      : `/${withoutHash}`;

  if (
    pathWithLeadingSlash.length > 1 &&
    pathWithLeadingSlash.endsWith('/')
  ) {
    return pathWithLeadingSlash.slice(
      0,
      -1,
    );
  }

  return pathWithLeadingSlash;
}