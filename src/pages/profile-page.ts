import { LitElement, css, html } from 'lit';
import { customElement, state } from 'lit/decorators.js';

import '@material/web/button/filled-button.js';
import '@material/web/button/outlined-button.js';
import '@material/web/icon/icon.js';

import '../components/account/account-layout';
import '../components/shared/elan-avatar';
import '../components/shared/elan-page-container';
import '../components/shared/elan-section-header';
import '../components/shared/elan-status-chip';
import '../components/shared/elan-surface-card';

import { authService } from '../services/auth.service';

type ProfileUser = {
  id?: string;
  firstName?: string;
  lastName?: string;
  fullName?: string;
  name?: string;
  email?: string;
  phone?: string;
  avatarUrl?: string;
  avatar?: string;
  createdAt?: string;
};

@customElement('elan-profile-page')
export class ElanProfilePage extends LitElement {
  @state()
  private user: ProfileUser | null = null;

  static styles = css`
    :host {
      display: block;
      min-height: 100%;
      background:
        var(
          --elan-color-background,
          var(--color-background, #fff9f6)
        );
      color:
        var(
          --elan-color-text,
          var(--color-text, #211a1d)
        );
      box-sizing: border-box;
    }

    .page-content {
      display: flex;
      flex-direction: column;
      gap: 24px;
    }

    .profile-hero {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 24px;
    }

    .profile-identity {
      display: flex;
      align-items: center;
      gap: 20px;
      min-width: 0;
    }

    .profile-copy {
      min-width: 0;
    }

    .profile-name {
      margin: 0;
      color:
        var(
          --elan-color-text,
          var(--color-text, #211a1d)
        );
      font-size: clamp(1.4rem, 3vw, 2rem);
      font-weight: 700;
      line-height: 1.2;
      letter-spacing: -0.02em;
    }

    .profile-email {
      overflow: hidden;
      margin: 7px 0 0;
      color:
        var(
          --elan-color-text-muted,
          var(--color-text-muted, #6f6267)
        );
      font-size: 0.95rem;
      line-height: 1.5;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .profile-status {
      margin-top: 12px;
    }

    .hero-actions {
      display: flex;
      flex-shrink: 0;
      flex-wrap: wrap;
      justify-content: flex-end;
      gap: 12px;
    }

    md-filled-button,
    md-outlined-button {
      --md-sys-color-primary:
        var(
          --elan-color-primary,
          var(--color-primary, #7b1e3a)
        );
      --md-sys-color-on-primary: #ffffff;
      --md-sys-color-outline:
        var(
          --elan-color-primary,
          var(--color-primary, #7b1e3a)
        );
      --md-sys-shape-corner-full: 12px;
    }

    .dashboard-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 16px;
    }

    .summary-card {
      display: flex;
      align-items: center;
      gap: 16px;
      min-height: 104px;
    }

    .summary-icon {
      display: grid;
      flex-shrink: 0;
      width: 48px;
      height: 48px;
      place-items: center;
      border-radius: 14px;
      background: rgb(123 30 58 / 9%);
      color:
        var(
          --elan-color-primary,
          var(--color-primary, #7b1e3a)
        );
    }

    .summary-icon md-icon {
      font-size: 24px;
    }

    .summary-content {
      min-width: 0;
    }

    .summary-value {
      margin: 0;
      color:
        var(
          --elan-color-text,
          var(--color-text, #211a1d)
        );
      font-size: 1.35rem;
      font-weight: 700;
      line-height: 1.2;
    }

    .summary-label {
      margin: 5px 0 0;
      color:
        var(
          --elan-color-text-muted,
          var(--color-text-muted, #6f6267)
        );
      font-size: 0.85rem;
      line-height: 1.4;
    }

    .details-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 16px;
      margin-top: 20px;
    }

    .detail-item {
      min-width: 0;
      padding: 16px;
      border: 1px solid rgb(33 26 29 / 8%);
      border-radius: 12px;
      background: rgb(255 249 246 / 55%);
    }

    .detail-label {
      margin: 0;
      color:
        var(
          --elan-color-text-muted,
          var(--color-text-muted, #6f6267)
        );
      font-size: 0.78rem;
      font-weight: 600;
      line-height: 1.4;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .detail-value {
      overflow-wrap: anywhere;
      margin: 7px 0 0;
      color:
        var(
          --elan-color-text,
          var(--color-text, #211a1d)
        );
      font-size: 0.95rem;
      font-weight: 500;
      line-height: 1.5;
    }

    .quick-actions {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 16px;
      margin-top: 20px;
    }

    .quick-action {
      display: flex;
      align-items: flex-start;
      gap: 14px;
      width: 100%;
      min-height: 112px;
      padding: 16px;
      border: 1px solid rgb(33 26 29 / 9%);
      border-radius: 14px;
      background: transparent;
      color: inherit;
      font: inherit;
      text-align: start;
      cursor: pointer;
      box-sizing: border-box;
      transition:
        border-color 150ms ease,
        background-color 150ms ease;
    }

    .quick-action:hover {
      border-color: rgb(123 30 58 / 30%);
      background: rgb(123 30 58 / 5%);
    }

    .quick-action:focus-visible {
      outline: 3px solid rgb(123 30 58 / 22%);
      outline-offset: 2px;
    }

    .quick-action md-icon {
      flex-shrink: 0;
      color:
        var(
          --elan-color-primary,
          var(--color-primary, #7b1e3a)
        );
    }

    .quick-action-title {
      display: block;
      color:
        var(
          --elan-color-text,
          var(--color-text, #211a1d)
        );
      font-size: 0.95rem;
      font-weight: 700;
      line-height: 1.35;
    }

    .quick-action-description {
      display: block;
      margin-top: 5px;
      color:
        var(
          --elan-color-text-muted,
          var(--color-text-muted, #6f6267)
        );
      font-size: 0.82rem;
      line-height: 1.5;
    }

    @media (max-width: 1050px) {
      .dashboard-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }

      .quick-actions {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }

    @media (max-width: 700px) {
      .profile-hero {
        align-items: flex-start;
        flex-direction: column;
      }

      .hero-actions {
        width: 100%;
        justify-content: flex-start;
      }

      .dashboard-grid,
      .details-grid,
      .quick-actions {
        grid-template-columns: minmax(0, 1fr);
      }
    }

    @media (max-width: 480px) {
      .profile-identity {
        align-items: flex-start;
      }

      .hero-actions {
        flex-direction: column;
      }

      md-filled-button,
      md-outlined-button {
        width: 100%;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .quick-action {
        transition: none;
      }
    }
  `;

  connectedCallback(): void {
    super.connectedCallback();
    this.loadCurrentUser();
  }

  private loadCurrentUser(): void {
    const service = authService as unknown as {
      getCurrentUser?: () => ProfileUser | null;
      currentUser?: ProfileUser | null;
    };

    if (typeof service.getCurrentUser === 'function') {
      this.user = service.getCurrentUser();
      return;
    }

    this.user = service.currentUser ?? null;
  }

  private get displayName(): string {
    if (!this.user) {
      return 'ELAN Customer';
    }

    if (this.user.fullName?.trim()) {
      return this.user.fullName.trim();
    }

    if (this.user.name?.trim()) {
      return this.user.name.trim();
    }

    const combinedName = [
      this.user.firstName,
      this.user.lastName,
    ]
      .filter((value): value is string =>
        Boolean(value?.trim()),
      )
      .join(' ')
      .trim();

    return combinedName || 'ELAN Customer';
  }

  private get displayEmail(): string {
    return this.user?.email?.trim() || 'No email available';
  }

  private get displayPhone(): string {
    return this.user?.phone?.trim() || 'Not added yet';
  }

  private get avatarUrl(): string {
    return (
      this.user?.avatarUrl?.trim() ||
      this.user?.avatar?.trim() ||
      ''
    );
  }

  private get currentPath(): string {
    return window.location.pathname;
  }

  private get accountBasePath(): string {
    return this.currentPath.startsWith('/account')
      ? '/account'
      : '';
  }

  private navigate(path: string): void {
    const normalizedPath = `${this.accountBasePath}${path}`;

    this.dispatchEvent(
      new CustomEvent('elan:navigate', {
        detail: {
          path: normalizedPath,
        },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private handleLogout(): void {
    const service = authService as unknown as {
      logout?: () => void | Promise<void>;
    };

    const result = service.logout?.();

    if (result instanceof Promise) {
      void result.then(() => {
        this.dispatchLogoutEvents();
      });

      return;
    }

    this.dispatchLogoutEvents();
  }

  private dispatchLogoutEvents(): void {
    this.dispatchEvent(
      new CustomEvent('elan:user-logged-out', {
        detail: {},
        bubbles: true,
        composed: true,
      }),
    );

    this.navigate('/login');
  }

  render() {
    return html`
      <elan-page-container size="wide">
        <elan-account-layout
          .currentPath=${this.currentPath}
          .basePath=${this.accountBasePath}
          .userName=${this.displayName}
          .userEmail=${this.displayEmail}
          .avatarUrl=${this.avatarUrl}
        >
          <div class="page-content">
            <elan-surface-card
              padding="large"
              ariaLabel="Profile overview"
            >
              <div class="profile-hero">
                <div class="profile-identity">
                  <elan-avatar
                    size="x-large"
                    .src=${this.avatarUrl}
                    .name=${this.displayName}
                    .alt=${`${this.displayName} profile picture`}
                  ></elan-avatar>

                  <div class="profile-copy">
                    <h1 class="profile-name">
                      ${this.displayName}
                    </h1>

                    <p class="profile-email">
                      ${this.displayEmail}
                    </p>

                    <div class="profile-status">
                      <elan-status-chip
                        label="Active account"
                        tone="success"
                        icon="verified"
                      ></elan-status-chip>
                    </div>
                  </div>
                </div>

                <div class="hero-actions">
                  <md-filled-button
                    @click=${() =>
                      this.navigate('/profile/edit')}
                  >
                    <md-icon slot="icon">
                      edit
                    </md-icon>
                    Edit profile
                  </md-filled-button>

                  <md-outlined-button
                    @click=${this.handleLogout}
                  >
                    <md-icon slot="icon">
                      logout
                    </md-icon>
                    Sign out
                  </md-outlined-button>
                </div>
              </div>
            </elan-surface-card>

            <div class="dashboard-grid">
              <elan-surface-card
                padding="medium"
                bordered
              >
                <div class="summary-card">
                  <div
                    class="summary-icon"
                    aria-hidden="true"
                  >
                    <md-icon>shopping_bag</md-icon>
                  </div>

                  <div class="summary-content">
                    <p class="summary-value">0</p>
                    <p class="summary-label">
                      Total orders
                    </p>
                  </div>
                </div>
              </elan-surface-card>

              <elan-surface-card
                padding="medium"
                bordered
              >
                <div class="summary-card">
                  <div
                    class="summary-icon"
                    aria-hidden="true"
                  >
                    <md-icon>favorite</md-icon>
                  </div>

                  <div class="summary-content">
                    <p class="summary-value">0</p>
                    <p class="summary-label">
                      Wishlist items
                    </p>
                  </div>
                </div>
              </elan-surface-card>

              <elan-surface-card
                padding="medium"
                bordered
              >
                <div class="summary-card">
                  <div
                    class="summary-icon"
                    aria-hidden="true"
                  >
                    <md-icon>rate_review</md-icon>
                  </div>

                  <div class="summary-content">
                    <p class="summary-value">0</p>
                    <p class="summary-label">
                      Submitted reviews
                    </p>
                  </div>
                </div>
              </elan-surface-card>
            </div>

            <elan-surface-card
              padding="large"
              ariaLabel="Personal information"
            >
              <elan-section-header
                heading="Personal information"
                description="Review the basic details associated with your ELAN account."
                eyebrow="Account details"
                .headingLevel=${2}
              >
                <md-outlined-button
                  slot="actions"
                  @click=${() =>
                    this.navigate('/profile/edit')}
                >
                  Edit details
                </md-outlined-button>
              </elan-section-header>

              <div class="details-grid">
                <div class="detail-item">
                  <p class="detail-label">
                    Full name
                  </p>
                  <p class="detail-value">
                    ${this.displayName}
                  </p>
                </div>

                <div class="detail-item">
                  <p class="detail-label">
                    Email address
                  </p>
                  <p class="detail-value">
                    ${this.displayEmail}
                  </p>
                </div>

                <div class="detail-item">
                  <p class="detail-label">
                    Phone number
                  </p>
                  <p class="detail-value">
                    ${this.displayPhone}
                  </p>
                </div>

                <div class="detail-item">
                  <p class="detail-label">
                    Account status
                  </p>
                  <p class="detail-value">
                    Active
                  </p>
                </div>
              </div>
            </elan-surface-card>

            <elan-surface-card
              padding="large"
              ariaLabel="Quick account actions"
            >
              <elan-section-header
                heading="Quick actions"
                description="Access your most important account areas."
                eyebrow="Explore"
                .headingLevel=${2}
              ></elan-section-header>

              <div class="quick-actions">
                <button
                  class="quick-action"
                  type="button"
                  @click=${() => this.navigate('/orders')}
                >
                  <md-icon aria-hidden="true">
                    receipt_long
                  </md-icon>

                  <span>
                    <span class="quick-action-title">
                      View orders
                    </span>

                    <span class="quick-action-description">
                      Track previous and current purchases.
                    </span>
                  </span>
                </button>

                <button
                  class="quick-action"
                  type="button"
                  @click=${() =>
                    this.navigate('/wishlist')}
                >
                  <md-icon aria-hidden="true">
                    favorite
                  </md-icon>

                  <span>
                    <span class="quick-action-title">
                      Open wishlist
                    </span>

                    <span class="quick-action-description">
                      Review your saved fashion items.
                    </span>
                  </span>
                </button>

                <button
                  class="quick-action"
                  type="button"
                  @click=${() =>
                    this.navigate('/reviews')}
                >
                  <md-icon aria-hidden="true">
                    reviews
                  </md-icon>

                  <span>
                    <span class="quick-action-title">
                      Manage reviews
                    </span>

                    <span class="quick-action-description">
                      View and submit product feedback.
                    </span>
                  </span>
                </button>
              </div>
            </elan-surface-card>
          </div>
        </elan-account-layout>
      </elan-page-container>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'elan-profile-page': ElanProfilePage;
  }
}