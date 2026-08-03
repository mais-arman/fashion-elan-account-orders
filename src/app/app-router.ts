import { APP_EVENTS } from '../events/event-names';
import type { NavigateDetail } from '../events/event-types';
import type { AppRoute } from './routes';
import { ROUTES } from './routes';

const VALID_ROUTES = new Set<string>(
  Object.values(ROUTES),
);

export function resolveRoute(
  pathname: string,
): AppRoute {
  const cleanPath = normalizePath(pathname);

  const withoutAccountPrefix =
    cleanPath.startsWith('/account/')
      ? cleanPath.replace('/account', '')
      : cleanPath;

  if (VALID_ROUTES.has(withoutAccountPrefix)) {
    return withoutAccountPrefix as AppRoute;
  }

  if (
    cleanPath === '/' ||
    cleanPath === '/account'
  ) {
    return ROUTES.LOGIN;
  }

  return ROUTES.LOGIN;
}

export function requestNavigation(
  path: AppRoute,
  replace = false,
): void {
  const detail: NavigateDetail = {
    path,
    replace,
  };

  const shouldNavigateLocally = window.dispatchEvent(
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

  if (replace) {
    window.history.replaceState({}, '', path);
  } else {
    window.history.pushState({}, '', path);
  }

  window.dispatchEvent(new PopStateEvent('popstate'));
}

function normalizePath(pathname: string): string {
  if (!pathname || pathname === '/') {
    return '/';
  }

  const withoutQuery = pathname.split('?')[0];
  const withoutHash = withoutQuery.split('#')[0];

  if (
    withoutHash.length > 1 &&
    withoutHash.endsWith('/')
  ) {
    return withoutHash.slice(0, -1);
  }

  return withoutHash;
}