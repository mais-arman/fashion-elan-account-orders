import { LitElement, css, html } from 'lit';
import {
  customElement,
  property,
  state,
} from 'lit/decorators.js';

import '@material/web/button/filled-button.js';
import '@material/web/button/outlined-button.js';
import '@material/web/icon/icon.js';

import {
  requestNavigation,
} from '../app/app-router';
import { ROUTES } from '../app/routes';
import {
  dispatchAppEvent,
} from '../events/event-bus';
import {
  APP_EVENTS,
} from '../events/event-names';
import type {
  UserLoggedOutDetail,
} from '../events/event-types';
import type { User } from '../models/user.model';
import {
  AuthError,
  authService,
} from '../services/auth.service';
import {
  globalStyles,
} from '../styles/global-styles';

@customElement('elan-profile-page')
export class ElanProfilePage extends LitElement {
  @property({ attribute: false })
  user: User | null = null;

  @state()
  private isLoggingOut = false;

  @state()
  private logoutError = '';

  static styles = [
    ...globalStyles,
    css`
      .page {
        min-height: 100vh;
        padding: clamp(24px, 6vw, 72px);
        background: var(--elan-color-background);
      }

      .container {
        width: min(100%, 960px);
        margin-inline: auto;
      }

      .brand {
        margin-bottom: var(--elan-space-4);
        color: var(--elan-color-primary);
        font-size: var(--elan-font-size-xl);
        font-weight: 700;
        letter-spacing: 0.16em;
      }

      .profile-card {
        padding: clamp(24px, 5vw, 48px);
        border: 1px solid
          var(--elan-color-divider);
        border-radius:
          var(--elan-radius-card);
        background:
          var(--elan-color-surface);
        box-shadow:
          var(--elan-shadow-sm);
      }

      .avatar {
        display: grid;
        width: 88px;
        height: 88px;
        margin-bottom: var(--elan-space-3);
        place-items: center;
        color: #ffffff;
        background: var(--elan-color-primary);
        border-radius: 50%;
      }

      .avatar md-icon {
        font-size: 42px;
      }

      h1 {
        margin-bottom: 6px;
      }

      .email {
        color: var(--elan-color-text-muted);
      }

      .information {
        padding: var(--elan-space-2);
        margin: var(--elan-space-3) 0;
        color: var(--elan-color-text-muted);
        background:
          var(--elan-color-surface-soft);
        border-radius:
          var(--elan-radius-input);
      }

      .actions {
        display: flex;
        flex-wrap: wrap;
        gap: 12px;
      }

      .primary-action {
        --md-filled-button-container-color:
          var(--elan-color-primary);
      }

      .logout-action {
        --md-outlined-button-label-text-color:
          var(--elan-color-primary);
        --md-outlined-button-outline-color:
          var(--elan-color-primary);
      }

      .error {
        margin-top: var(--elan-space-2);
        color: var(--elan-color-error);
      }
    `,
  ];

  render() {
    if (!this.user) {
      return html``;
    }

    return html`
      <main class="page">
        <div class="container">
          <div class="brand">ELAN</div>

          <section class="profile-card">
            <div class="avatar">
              <md-icon>person</md-icon>
            </div>

            <h1>${this.user.fullName}</h1>

            <p class="email">
              ${this.user.email}
            </p>

            <div class="information">
              Manage your personal details, order
              history, wishlist and reviews.
            </div>

            <div class="actions">
              <md-filled-button
                class="primary-action"
                @click=${this.openOrders}
              >
                <md-icon slot="icon">
                  shopping_bag
                </md-icon>

                View orders
              </md-filled-button>

              <md-outlined-button
                class="logout-action"
                ?disabled=${this.isLoggingOut}
                @click=${this.handleLogout}
              >
                <md-icon slot="icon">
                  logout
                </md-icon>

                ${this.isLoggingOut
                  ? 'Signing out...'
                  : 'Sign out'}
              </md-outlined-button>
            </div>

            ${this.logoutError
              ? html`
                  <p class="error" role="alert">
                    ${this.logoutError}
                  </p>
                `
              : null}
          </section>
        </div>
      </main>
    `;
  }

  private openOrders = (): void => {
    requestNavigation(ROUTES.ORDERS);
  };

  private handleLogout =
    async (): Promise<void> => {
      if (!this.user || this.isLoggingOut) {
        return;
      }

      this.isLoggingOut = true;
      this.logoutError = '';

      try {
        const userId = this.user.id;

        await authService.logout();

        dispatchAppEvent<UserLoggedOutDetail>(
          APP_EVENTS.USER_LOGGED_OUT,
          { userId },
        );

        requestNavigation(
          ROUTES.LOGIN,
          true,
        );
      } catch (error: unknown) {
        this.logoutError =
          error instanceof AuthError
            ? error.message
            : 'Unable to sign out. Please try again.';
      } finally {
        this.isLoggingOut = false;
      }
    };
}

declare global {
  interface HTMLElementTagNameMap {
    'elan-profile-page': ElanProfilePage;
  }
}