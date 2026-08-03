import { LitElement, css, html } from 'lit';
import { customElement, property } from 'lit/decorators.js';

import '../shared/elan-avatar';
import '../shared/elan-surface-card';
import './account-navigation';

@customElement('elan-account-layout')
export class ElanAccountLayout extends LitElement {
  @property({ type: String })
  currentPath = '/account/profile';

  @property({ type: String })
  basePath = '/account';

  @property({ type: String })
  userName = '';

  @property({ type: String })
  userEmail = '';

  @property({ type: String })
  avatarUrl = '';

  static styles = css`
    :host {
      display: block;
      width: 100%;
      box-sizing: border-box;
    }

    .layout {
      display: grid;
      grid-template-columns: minmax(220px, 280px) minmax(0, 1fr);
      align-items: start;
      gap: 24px;
    }

    .sidebar {
      position: sticky;
      top: 24px;
      min-width: 0;
    }

    .sidebar-content {
      display: flex;
      flex-direction: column;
      gap: 24px;
    }

    .user-summary {
      display: flex;
      align-items: center;
      gap: 14px;
      min-width: 0;
    }

    .user-details {
      min-width: 0;
    }

    .user-name {
      overflow: hidden;
      margin: 0;
      color:
        var(
          --elan-color-text,
          var(--color-text, #211a1d)
        );
      font-size: 1rem;
      font-weight: 700;
      line-height: 1.35;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .user-email {
      overflow: hidden;
      margin: 4px 0 0;
      color:
        var(
          --elan-color-text-muted,
          var(--color-text-muted, #6f6267)
        );
      font-size: 0.82rem;
      line-height: 1.4;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .divider {
      width: 100%;
      height: 1px;
      background: rgb(33 26 29 / 8%);
    }

    .main-content {
      min-width: 0;
    }

    @media (max-width: 900px) {
      .layout {
        grid-template-columns: minmax(0, 1fr);
      }

      .sidebar {
        position: static;
      }

      .sidebar-content {
        gap: 18px;
      }
    }

    @media (max-width: 600px) {
      .layout {
        gap: 18px;
      }
    }
  `;

  render() {
    const displayName =
      this.userName.trim() || 'ELAN Customer';

    const displayEmail =
      this.userEmail.trim() || 'Account overview';

    return html`
      <div class="layout">
        <aside
          class="sidebar"
          aria-label="Account menu"
        >
          <elan-surface-card
            padding="small"
            bordered
            ariaLabel="Account navigation"
          >
            <div class="sidebar-content">
              <div class="user-summary">
                <elan-avatar
                  size="medium"
                  .src=${this.avatarUrl}
                  .name=${displayName}
                  .alt=${`${displayName} profile picture`}
                ></elan-avatar>

                <div class="user-details">
                  <p class="user-name">
                    ${displayName}
                  </p>

                  <p class="user-email">
                    ${displayEmail}
                  </p>
                </div>
              </div>

              <div class="divider" aria-hidden="true"></div>

              <elan-account-navigation
                .currentPath=${this.currentPath}
                .basePath=${this.basePath}
              ></elan-account-navigation>
            </div>
          </elan-surface-card>
        </aside>

        <main class="main-content">
          <slot></slot>
        </main>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'elan-account-layout': ElanAccountLayout;
  }
}