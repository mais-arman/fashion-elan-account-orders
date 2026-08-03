import {
  LitElement,
  css,
  html,
} from 'lit';

import {
  customElement,
  state,
} from 'lit/decorators.js';

import '../pages/edit-profile-page';
import '../pages/login-page';
import '../pages/profile-page';
import '../pages/register-page';

import {
  APP_EVENTS,
} from '../events/event-names';

import type {
  NavigateDetail,
  UserLoggedInDetail,
} from '../events/event-types';

import type {
  User,
} from '../models/user.model';

import {
  authService,
} from '../services/auth.service';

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

      .placeholder-page {
        display: grid;
        min-height: 100vh;
        padding: var(--elan-space-3);
        place-items: center;
        background:
          var(--elan-color-background);
        box-sizing: border-box;
      }

      .placeholder-card {
        width: min(100%, 560px);
        padding: var(--elan-space-4);
        border: 1px solid
          var(--elan-color-divider);
        border-radius:
          var(--elan-radius-card);
        background:
          var(--elan-color-surface);
        box-shadow:
          var(--elan-shadow-sm);
        box-sizing: border-box;
      }

      .placeholder-card h1 {
        margin: 0;
        color:
          var(--elan-color-text);
        font-size: 1.75rem;
        line-height: 1.25;
      }

      .placeholder-card p {
        margin: var(--elan-space-2) 0 0;
        color:
          var(--elan-color-text-muted);
        line-height: 1.6;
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

    /*
     * أحداث التنقل الصادرة من العناصر الموجودة داخل
     * Shadow DOM تصل إلى elan-account-app لأن الحدث
     * يستخدم bubbles: true وcomposed: true.
     */
    this.addEventListener(
      APP_EVENTS.NAVIGATE,
      this.handleNavigationRequest as EventListener,
    );

    this.applyRouteGuard();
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

    this.removeEventListener(
      APP_EVENTS.NAVIGATE,
      this.handleNavigationRequest as EventListener,
    );

    super.disconnectedCallback();
  }

  render() {
    switch (this.currentRoute) {
      case ROUTES.LOGIN:
        return html`
          <elan-login-page></elan-login-page>
        `;

      case ROUTES.REGISTER:
        return html`
          <elan-register-page>
          </elan-register-page>
        `;

      case ROUTES.PROFILE:
        return html`
          <elan-profile-page>
          </elan-profile-page>
        `;

      case ROUTES.EDIT_PROFILE:
        return html`
          <elan-edit-profile-page>
          </elan-edit-profile-page>
        `;

      case ROUTES.ORDERS:
        return this.renderComingSoon(
          'Order history',
          'Order history will be implemented in Phase 6.',
        );

      case ROUTES.WISHLIST:
        return this.renderComingSoon(
          'Wishlist',
          'Wishlist products will be received from the Catalog microfrontend.',
        );

      case ROUTES.REVIEWS:
        return this.renderComingSoon(
          'Reviews',
          'Reviews and ratings will be implemented in a later phase.',
        );

      default:
        return html`
          <elan-login-page></elan-login-page>
        `;
    }
  }

  private renderComingSoon(
    title: string,
    description: string,
  ) {
    return html`
      <main class="placeholder-page">
        <section class="placeholder-card">
          <h1>${title}</h1>
          <p>${description}</p>
        </section>
      </main>
    `;
  }

  private handleLocationChange = (): void => {
    this.currentRoute = resolveRoute(
      window.location.pathname,
    );

    /*
     * نقرأ المستخدم من الخدمة مرة أخرى، لأن حالة
     * الجلسة قد تكون تغيرت قبل حدوث popstate.
     */
    this.currentUser =
      authService.getCurrentUser();

    this.applyRouteGuard();
  };

  private handleNavigationRequest = (
    event: Event,
  ): void => {
    const customEvent =
      event as CustomEvent<NavigateDetail>;

    /*
     * نوقف وصول الحدث الأصلي إلى window؛ لأن
     * requestNavigation سيرسل حدثًا جديدًا إلى window
     * حتى يستطيع Shell اعتراضه عند الدمج.
     */
    customEvent.stopPropagation();

    const requestedPath =
      customEvent.detail?.path;

    if (!requestedPath) {
      return;
    }

    requestNavigation(
      requestedPath,
      customEvent.detail.replace ?? false,
    );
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

  private handleUserLoggedOut = (): void => {
    this.currentUser = null;

    if (this.currentRoute !== ROUTES.LOGIN) {
      requestNavigation(
        ROUTES.LOGIN,
        true,
      );
    }
  };

  private applyRouteGuard(): void {
    const isAuthenticated =
      this.currentUser !== null;

    if (
      isProtectedRoute(this.currentRoute) &&
      !isAuthenticated
    ) {
      requestNavigation(
        ROUTES.LOGIN,
        true,
      );

      return;
    }

    if (
      isAuthenticated &&
      (
        this.currentRoute === ROUTES.LOGIN ||
        this.currentRoute === ROUTES.REGISTER
      )
    ) {
      requestNavigation(
        ROUTES.PROFILE,
        true,
      );
    }
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'elan-account-app': ElanAccountApp;
  }
}