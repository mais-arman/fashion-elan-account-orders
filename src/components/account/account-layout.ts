import {
  LitElement,
  css,
  html,
} from 'lit';

import {
  customElement,
  property,
} from 'lit/decorators.js';

import './account-navigation';
import '../shared/elan-avatar';
import '../shared/elan-skip-link';

@customElement('elan-account-layout')
export class ElanAccountLayout extends LitElement {
  @property({
    type: String,
  })
  currentPath = '/profile';

  @property({
    type: String,
  })
  basePath = '';

  @property({
    type: String,
  })
  userName =
    'ELAN Customer';

  @property({
    type: String,
  })
  userEmail = '';

  @property({
    type: String,
  })
  avatarUrl = '';

  static styles = css`
    :host {
      display: block;
      width: 100%;
    }

    * {
      box-sizing: border-box;
    }

    .layout {
      display: grid;
      grid-template-columns:
        minmax(
          230px,
          280px
        )
        minmax(0, 1fr);
      align-items: start;
      gap: 28px;
      width: 100%;
    }

    .sidebar {
      position: sticky;
      top: 24px;
      overflow: hidden;
      border: 1px solid
        var(
          --elan-color-divider,
          rgb(33 26 29 / 10%)
        );
      border-radius: 16px;
      background:
        var(
          --elan-color-surface,
          #ffffff
        );
      padding: 20px;
    }

    .user-summary {
      display: flex;
      min-width: 0;
      align-items: center;
      gap: 12px;
      padding-bottom: 18px;
      border-bottom: 1px solid
        var(
          --elan-color-divider,
          rgb(33 26 29 / 10%)
        );
    }

    .user-content {
      min-width: 0;
    }

    .user-name {
      margin: 0;
      overflow: hidden;
      color:
        var(
          --elan-color-text,
          #211a1d
        );
      font-size: 1rem;
      font-weight: 700;
      line-height: 1.4;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .user-email {
      margin: 4px 0 0;
      overflow: hidden;
      color:
        var(
          --elan-color-text-muted,
          #6f6267
        );
      font-size: 0.8rem;
      line-height: 1.4;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .navigation-container {
      margin-top: 16px;
    }

    .main-content {
      min-width: 0;
      outline: none;
    }

    .main-content:focus-visible {
      border-radius: 16px;
      outline: 3px solid
        rgb(
          123 30 58 /
          22%
        );
      outline-offset: 4px;
    }

    @media (
      max-width: 900px
    ) {
      .layout {
        grid-template-columns:
          minmax(0, 1fr);
        gap: 20px;
      }

      .sidebar {
        position: static;
      }
    }

    @media (
      max-width: 520px
    ) {
      .sidebar {
        padding: 16px;
      }
    }
  `;

  render() {
    return html`
      <elan-skip-link
        targetId="elan-main-content"
      ></elan-skip-link>

      <div class="layout">
        <aside
          class="sidebar"
          aria-label="Account sidebar"
        >
          <div class="user-summary">
            <elan-avatar
              .name=${this.userName}
              .imageUrl=${this.avatarUrl}
              size="medium"
            ></elan-avatar>

            <div class="user-content">
              <p class="user-name">
                ${this.userName}
              </p>

              <p class="user-email">
                ${this.userEmail}
              </p>
            </div>
          </div>

          <div
            class="navigation-container"
          >
            <elan-account-navigation
              .currentPath=${this.currentPath}
              .basePath=${this.basePath}
            ></elan-account-navigation>
          </div>
        </aside>

        <main
          id="elan-main-content"
          class="main-content"
          tabindex="-1"
        >
          <slot></slot>
        </main>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'elan-account-layout':
      ElanAccountLayout;
  }
}