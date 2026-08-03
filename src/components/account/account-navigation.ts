import {
  LitElement,
  css,
  html,
  nothing,
} from 'lit';

import {
  customElement,
  property,
} from 'lit/decorators.js';

import '@material/web/icon/icon.js';

export type AccountNavigationItem = {
  label: string;
  icon: string;
  path: string;
  exact?: boolean;
};

const DEFAULT_ITEMS: AccountNavigationItem[] = [
  {
    label: 'Profile',
    icon: 'person',
    path: '/profile',
    exact: true,
  },
  {
    label: 'Edit profile',
    icon: 'edit',
    path: '/profile/edit',
    exact: true,
  },
  {
    label: 'Orders',
    icon: 'shopping_bag',
    path: '/orders',
    exact: true,
  },
  {
    label: 'Wishlist',
    icon: 'favorite',
    path: '/wishlist',
    exact: true,
  },
  {
    label: 'Reviews',
    icon: 'rate_review',
    path: '/reviews',
    exact: true,
  },
];

@customElement('elan-account-navigation')
export class ElanAccountNavigation extends LitElement {
  @property({ type: String })
  currentPath = '/profile';

  @property({ type: String })
  basePath = '';

  @property({ attribute: false })
  items: AccountNavigationItem[] =
    DEFAULT_ITEMS;

  @property({
    type: Boolean,
    reflect: true,
  })
  compact = false;

  static styles = css`
    :host {
      display: block;
      box-sizing: border-box;
    }

    nav {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .navigation-item {
      display: flex;
      align-items: center;
      gap: 12px;
      width: 100%;
      min-height: 48px;
      padding: 10px 14px;
      border: 0;
      border-radius: 12px;
      background: transparent;
      color:
        var(
          --elan-color-text-muted,
          var(--color-text-muted, #6f6267)
        );
      font: inherit;
      font-size: 0.94rem;
      font-weight: 500;
      text-align: start;
      text-decoration: none;
      cursor: pointer;
      box-sizing: border-box;
      transition:
        background-color 150ms ease,
        color 150ms ease;
    }

    .navigation-item:hover {
      background: rgb(123 30 58 / 7%);
      color:
        var(
          --elan-color-primary,
          var(--color-primary, #7b1e3a)
        );
    }

    .navigation-item:focus-visible {
      outline: 3px solid
        rgb(123 30 58 / 22%);
      outline-offset: 2px;
    }

    .navigation-item.active {
      background: rgb(123 30 58 / 11%);
      color:
        var(
          --elan-color-primary,
          var(--color-primary, #7b1e3a)
        );
      font-weight: 700;
    }

    md-icon {
      flex-shrink: 0;
      font-size: 21px;
    }

    .label {
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    :host([compact]) nav {
      flex-direction: row;
      overflow-x: auto;
      gap: 8px;
      padding-bottom: 4px;
      scrollbar-width: thin;
    }

    :host([compact]) .navigation-item {
      flex: 0 0 auto;
      width: auto;
      min-height: 42px;
      padding: 8px 12px;
      white-space: nowrap;
    }

    @media (max-width: 900px) {
      nav {
        flex-direction: row;
        overflow-x: auto;
        gap: 8px;
        padding-bottom: 4px;
        scrollbar-width: thin;
      }

      .navigation-item {
        flex: 0 0 auto;
        width: auto;
        min-height: 42px;
        padding: 8px 12px;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .navigation-item {
        transition: none;
      }
    }
  `;

  private normalizePath(
    path: string,
  ): string {
    if (!path) {
      return '/';
    }

    const withoutQuery =
      path.split('?')[0] ?? path;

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

  private getItemPath(
    item: AccountNavigationItem,
  ): string {
    /*
     * Standalone:
     * basePath = ''
     * النتيجة: /profile
     *
     * Shell integration:
     * basePath = '/account'
     * النتيجة: /account/profile
     */
    const normalizedBasePath =
      this.basePath.trim() === '' ||
      this.basePath.trim() === '/'
        ? ''
        : this.normalizePath(
            this.basePath,
          );

    return `${normalizedBasePath}${item.path}`;
  }

  private isItemActive(
    item: AccountNavigationItem,
  ): boolean {
    const currentPath =
      this.normalizePath(
        this.currentPath,
      );

    const itemPath =
      this.normalizePath(
        this.getItemPath(item),
      );

    if (item.exact) {
      return currentPath === itemPath;
    }

    return (
      currentPath === itemPath ||
      currentPath.startsWith(
        `${itemPath}/`,
      )
    );
  }

  private handleNavigation(
    event: MouseEvent,
    item: AccountNavigationItem,
  ): void {
    const hasModifier =
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      event.altKey;

    /*
     * نسمح بسلوك المتصفح الطبيعي عند:
     * Ctrl + Click
     * Shift + Click
     * Middle Click
     */
    if (
      hasModifier ||
      event.button !== 0
    ) {
      return;
    }

    event.preventDefault();

    const path =
      this.getItemPath(item);

    this.dispatchEvent(
      new CustomEvent(
        'elan:navigate',
        {
          detail: {
            path,
            replace: false,
          },
          bubbles: true,
          composed: true,
          cancelable: true,
        },
      ),
    );
  }

  render() {
    return html`
      <nav aria-label="Account navigation">
        ${this.items.map((item) => {
          const active =
            this.isItemActive(item);

          const itemPath =
            this.getItemPath(item);

          return html`
            <a
              class=${`navigation-item${
                active ? ' active' : ''
              }`}
              href=${itemPath}
              aria-current=${
                active
                  ? 'page'
                  : nothing
              }
              @click=${
                (event: MouseEvent) =>
                  this.handleNavigation(
                    event,
                    item,
                  )
              }
            >
              <md-icon
                aria-hidden="true"
              >
                ${item.icon}
              </md-icon>

              <span class="label">
                ${item.label}
              </span>
            </a>
          `;
        })}
      </nav>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'elan-account-navigation':
      ElanAccountNavigation;
  }
}