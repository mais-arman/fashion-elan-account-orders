import { LitElement, css, html } from 'lit';
import {
  customElement,
  state,
} from 'lit/decorators.js';

import '../pages/login-page';
import '../pages/profile-page';
import '../pages/register-page';

import {
  APP_EVENTS,
} from '../events/event-names';
import type {
  UserLoggedInDetail,
} from '../events/event-types';
import type { User } from '../models/user.model';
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
        min-height: 100vh;
      }

      .placeholder-page {
        display: grid;
        min-height: 100vh;
        padding: var(--elan-space-3);
        place-items: center;
        background: var(--elan-color-background);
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
          <elan-profile-page
            .user=${this.currentUser}
          ></elan-profile-page>
        `;

      case ROUTES.ORDERS:
        return this.renderComingSoon(
          'Order history',
          'Order history will be implemented in the next feature.',
        );

      case ROUTES.WISHLIST:
        return this.renderComingSoon(
          'Wishlist',
          'Wishlist products will be received from the Catalog microfrontend.',
        );

      case ROUTES.REVIEWS:
        return this.renderComingSoon(
          'Reviews',
          'Reviews and ratings will be implemented in a later feature.',
        );

      case ROUTES.EDIT_PROFILE:
        return this.renderComingSoon(
          'Edit profile',
          'Profile editing will be implemented in the next stage.',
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

    this.applyRouteGuard();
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