import {
  LitElement,
  css,
  html,
} from 'lit';

import {
  customElement,
  property,
  state,
} from 'lit/decorators.js';

import '../pages/edit-profile-page';
import '../pages/login-page';
import '../pages/order-details-page';
import '../pages/orders-page';
import '../pages/profile-page';
import '../pages/register-page';
import '../pages/reviews-page';
import '../pages/wishlist-page';

import {
  dispatchAppEvent,
} from '../events/event-bus';

import {
  APP_EVENTS,
} from '../events/event-names';

import type {
  NavigateDetail,
  OrderCompletedDetail,
  OrderHistoryUpdatedDetail,
  UserLoggedInDetail,
} from '../events/event-types';

import type {
  User,
} from '../models/user.model';

import {
  authService,
} from '../services/auth.service';

import {
  OrderIntegrationError,
  orderIntegrationService,
} from '../services/order-integration.service';

import {
  globalStyles,
} from '../styles/global-styles';

import {
  requestNavigation,
  resolveRoute,
} from './app-router';

import {
  type AppRoute,
  isProtectedRoute,
  ROUTES,
} from './routes';

@customElement('elan-account-app')
export class ElanAccountApp extends LitElement {
  @property({
    type: String,
    reflect: true,
  })
  route = '';

  @state()
  private currentRoute: AppRoute =
    resolveRoute(window.location.pathname);

  @state()
  private currentUser: User | null =
    authService.getCurrentUser();

  static styles = [
    ...globalStyles,

    css`
      :host {
        display: block;
        min-height: 100vh;
      }
    `,
  ];

  connectedCallback(): void {
    super.connectedCallback();

    window.addEventListener(
      'popstate',
      this.handleLocationChange,
    );

    window.addEventListener(
      APP_EVENTS.USER_LOGGED_IN,
      this.handleUserLoggedIn as EventListener,
    );

    window.addEventListener(
      APP_EVENTS.USER_REGISTERED,
      this.handleUserLoggedIn as EventListener,
    );

    window.addEventListener(
      APP_EVENTS.USER_LOGGED_OUT,
      this.handleUserLoggedOut,
    );

    window.addEventListener(
      APP_EVENTS.ORDER_COMPLETED,
      this.handleOrderCompleted as EventListener,
    );

    this.addEventListener(
      APP_EVENTS.NAVIGATE,
      this.handleNavigationRequest as EventListener,
    );

    this.syncRoute();
  }

  disconnectedCallback(): void {
    window.removeEventListener(
      'popstate',
      this.handleLocationChange,
    );

    window.removeEventListener(
      APP_EVENTS.USER_LOGGED_IN,
      this.handleUserLoggedIn as EventListener,
    );

    window.removeEventListener(
      APP_EVENTS.USER_REGISTERED,
      this.handleUserLoggedIn as EventListener,
    );

    window.removeEventListener(
      APP_EVENTS.USER_LOGGED_OUT,
      this.handleUserLoggedOut,
    );

    window.removeEventListener(
      APP_EVENTS.ORDER_COMPLETED,
      this.handleOrderCompleted as EventListener,
    );

    this.removeEventListener(
      APP_EVENTS.NAVIGATE,
      this.handleNavigationRequest as EventListener,
    );

    super.disconnectedCallback();
  }

  protected willUpdate(
    changedProperties: Map<PropertyKey, unknown>,
  ): void {
    if (
      changedProperties.has('route')
    ) {
      this.syncRoute();
    }
  }

  render() {
    switch (this.currentRoute) {
      case ROUTES.LOGIN:
        return html`
          <elan-login-page>
          </elan-login-page>
        `;

      case ROUTES.REGISTER:
        return html`
          <elan-register-page>
          </elan-register-page>
        `;

      case ROUTES.PROFILE:
        return html`
          <elan-profile-page
            .route=${this.activePath}
          ></elan-profile-page>
        `;

      case ROUTES.EDIT_PROFILE:
        return html`
          <elan-edit-profile-page
            .route=${this.activePath}
          ></elan-edit-profile-page>
        `;

      case ROUTES.ORDERS:
        return html`
          <elan-orders-page
            .route=${this.activePath}
          ></elan-orders-page>
        `;

      case ROUTES.ORDER_DETAILS:
        return html`
          <elan-order-details-page
            .route=${this.activePath}
          ></elan-order-details-page>
        `;

      case ROUTES.WISHLIST:
        return html`
          <elan-wishlist-page
            .route=${this.activePath}
          ></elan-wishlist-page>
        `;

      case ROUTES.REVIEWS:
        return html`
          <elan-reviews-page
            .route=${this.activePath}
          ></elan-reviews-page>
        `;

      default:
        return html`
          <elan-profile-page
            .route=${this.activePath}
          ></elan-profile-page>
        `;
    }
  }

  private get isEmbedded(): boolean {
    return this.route.trim().length > 0;
  }

  private get activePath(): string {
    const providedRoute =
      this.route.trim();

    if (providedRoute) {
      return providedRoute;
    }

    return window.location.pathname;
  }

  private syncRoute(): void {
    const activePath =
      this.activePath;

    if (
      activePath === '/account' ||
      activePath === '/'
    ) {
      this.currentRoute =
        ROUTES.PROFILE;
    } else {
      this.currentRoute =
        resolveRoute(activePath);
    }

    this.currentUser =
      authService.getCurrentUser();

    this.applyRouteGuard();
  }

  private navigate(
    path: string,
    replace = false,
  ): void {
    /*
     * Standalone mode:
     * this microfrontend owns the browser URL.
     */
    if (!this.isEmbedded) {
      requestNavigation(
        path,
        replace,
      );

      return;
    }

    /*
     * Shell mode:
     * the shell owns the browser URL.
     *
     * We only report the requested navigation.
     */
    dispatchAppEvent<NavigateDetail>(
      APP_EVENTS.NAVIGATE,
      {
        source: 'elan-account',
        path,
        replace,
      },
    );
  }

  private handleLocationChange =
    (): void => {
      /*
       * Ignore browser popstate while embedded.
       * The shell will update the route property.
       */
      if (this.isEmbedded) {
        return;
      }

      this.syncRoute();
    };

  private handleNavigationRequest = (
    event: Event,
  ): void => {
    const customEvent =
      event as CustomEvent<NavigateDetail>;

    const requestedPath =
      customEvent.detail?.path;

    if (!requestedPath) {
      return;
    }

    /*
     * In standalone mode, child page navigation
     * needs to be converted into real history
     * navigation by this root component.
     */
    if (!this.isEmbedded) {
      customEvent.stopPropagation();

      requestNavigation(
        requestedPath,
        customEvent.detail.replace ??
          false,
      );

      return;
    }

    /*
     * In shell mode we intentionally do NOT
     * stop propagation.
     *
     * The original elan:navigate event must
     * escape the shadow root and reach the shell.
     */
  };

  private handleUserLoggedIn = (
    event: Event,
  ): void => {
    const customEvent =
      event as CustomEvent<UserLoggedInDetail>;

    this.currentUser =
      customEvent.detail.user;

    this.applyRouteGuard();
  };

  private handleUserLoggedOut =
    (): void => {
      this.currentUser = null;

      if (
        this.currentRoute !==
        ROUTES.LOGIN
      ) {
        this.navigate(
          ROUTES.LOGIN,
          true,
        );
      }
    };

  private handleOrderCompleted = (
    event: Event,
  ): void => {
    const customEvent =
      event as CustomEvent<OrderCompletedDetail>;

    try {
      const result =
        orderIntegrationService
          .importCompletedOrder(
            customEvent.detail,
          );

      if (
        result.status ===
        'duplicate'
      ) {
        console.info(
          `[ELAN Account] Order ${result.order.orderNumber} already exists.`,
        );

        return;
      }

      const detail:
        OrderHistoryUpdatedDetail = {
          order: result.order,
          orders: result.orders,
          totalOrders:
            result.orders.length,
        };

      dispatchAppEvent(
        APP_EVENTS.ORDER_HISTORY_UPDATED,
        detail,
      );
    } catch (error: unknown) {
      if (
        error instanceof
        OrderIntegrationError
      ) {
        console.warn(
          `[ELAN Account] ${error.message}`,
        );

        return;
      }

      console.error(
        '[ELAN Account] Unable to import the completed order.',
        error,
      );
    }
  };

  private applyRouteGuard(): void {
    const isAuthenticated =
      this.currentUser !== null;

    if (
      isProtectedRoute(
        this.currentRoute,
      ) &&
      !isAuthenticated
    ) {
      this.navigate(
        ROUTES.LOGIN,
        true,
      );

      return;
    }

    if (
      isAuthenticated &&
      (
        this.currentRoute ===
          ROUTES.LOGIN ||
        this.currentRoute ===
          ROUTES.REGISTER
      )
    ) {
      this.navigate(
        ROUTES.PROFILE,
        true,
      );
    }
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'elan-account-app':
      ElanAccountApp;
  }
}