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

import {
  APP_EVENTS,
} from '../../events/event-names';

import type {
  NavigateDetail,
} from '../../events/event-types';

export type AccountNavigationItem = {
  label: string;
  path: string;

  icon:
    | 'profile'
    | 'edit'
    | 'orders'
    | 'wishlist'
    | 'reviews';
};

const DEFAULT_ITEMS:
  AccountNavigationItem[] = [
    {
      label: 'Profile',
      icon: 'profile',
      path: '/profile',
    },
    {
      label: 'Edit profile',
      icon: 'edit',
      path: '/profile/edit',
    },
    {
      label: 'Orders',
      icon: 'orders',
      path: '/orders',
    },
    {
      label: 'Wishlist',
      icon: 'wishlist',
      path: '/wishlist',
    },
    {
      label: 'Reviews',
      icon: 'reviews',
      path: '/reviews',
    },
  ];

@customElement(
  'elan-account-navigation',
)
export class ElanAccountNavigation
  extends LitElement
{
  @property({
    type: String,
  })
  currentPath = '/profile';

  @property({
    type: String,
  })
  basePath = '';

  @property({
    attribute: false,
  })
  items:
    AccountNavigationItem[] =
      DEFAULT_ITEMS;

  static styles = css`
    :host {
      display: block;
      width: 100%;
    }

    * {
      box-sizing: border-box;
    }

    nav {
      display: flex;
      width: 100%;
      flex-direction: column;
      gap: 6px;
    }

    .navigation-item {
      display: flex;
      width: 100%;
      min-height: 48px;
      align-items: center;
      gap: 12px;
      border-radius: 12px;
      background: transparent;
      padding: 10px 14px;
      color:
        var(
          --elan-color-text-muted,
          #6f6267
        );
      font-family:
        Roboto,
        sans-serif;
      font-size: 0.94rem;
      font-weight: 500;
      line-height: 1.4;
      text-decoration: none;
      transition:
        background-color 150ms ease,
        color 150ms ease;
    }

    .navigation-item:hover {
      background:
        rgb(
          123 30 58 /
          7%
        );
      color:
        var(
          --elan-color-primary,
          #7b1e3a
        );
    }

    .navigation-item:focus-visible {
      outline: 3px solid
        rgb(
          123 30 58 /
          28%
        );
      outline-offset: 2px;
    }

    .navigation-item.active {
      background:
        rgb(
          123 30 58 /
          11%
        );
      color:
        var(
          --elan-color-primary,
          #7b1e3a
        );
      font-weight: 700;
    }

    .icon {
      display: block;
      width: 22px;
      height: 22px;
      flex: 0 0 auto;
      fill: none;
      stroke: currentColor;
      stroke-linecap:
        round;
      stroke-linejoin:
        round;
      stroke-width: 1.8;
    }

    .label {
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    @media (
      max-width: 900px
    ) {
      nav {
        flex-direction: row;
        overflow-x: auto;
        gap: 8px;
        padding-bottom: 5px;
        scrollbar-width: thin;
      }

      .navigation-item {
        width: auto;
        min-height: 44px;
        flex: 0 0 auto;
        padding: 9px 12px;
      }
    }

    @media (
      prefers-reduced-motion:
        reduce
    ) {
      .navigation-item {
        transition: none;
      }
    }
  `;

  render() {
    return html`
      <nav
        aria-label="Account navigation"
      >
        ${this.items.map(
          (item) => {
            const active =
              this.isItemActive(
                item.path,
              );

            const resolvedPath =
              this.getItemPath(
                item.path,
              );

            return html`
              <a
                class=${`navigation-item ${
                  active
                    ? 'active'
                    : ''
                }`}
                href=${resolvedPath}
                aria-current=${
                  active
                    ? 'page'
                    : nothing
                }
                @click=${(
                  event:
                    MouseEvent,
                ) =>
                  this
                    .handleNavigation(
                      event,
                      resolvedPath,
                    )}
              >
                ${this.renderIcon(
                  item.icon,
                )}

                <span class="label">
                  ${item.label}
                </span>
              </a>
            `;
          },
        )}
      </nav>
    `;
  }

  private renderIcon(
    icon:
      AccountNavigationItem['icon'],
  ) {
    switch (icon) {
      case 'edit':
        return html`
          <svg
            class="icon"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              d="M4 20h4l11-11-4-4L4 16v4Z"
            ></path>
            <path
              d="m13.5 6.5 4 4"
            ></path>
          </svg>
        `;

      case 'orders':
        return html`
          <svg
            class="icon"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              d="M6 8h12l1 12H5L6 8Z"
            ></path>
            <path
              d="M9 8V6a3 3 0 0 1 6 0v2"
            ></path>
          </svg>
        `;

      case 'wishlist':
        return html`
          <svg
            class="icon"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8Z"
            ></path>
          </svg>
        `;

      case 'reviews':
        return html`
          <svg
            class="icon"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              d="M12 3l2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z"
            ></path>
          </svg>
        `;

      case 'profile':
      default:
        return html`
          <svg
            class="icon"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <circle
              cx="12"
              cy="8"
              r="4"
            ></circle>
            <path
              d="M4 21a8 8 0 0 1 16 0"
            ></path>
          </svg>
        `;
    }
  }

  private getItemPath(
    path: string,
  ): string {
    const normalizedBase =
      this.basePath === '/'
        ? ''
        : this.basePath
            .trim()
            .replace(
              /\/$/,
              '',
            );

    return `${normalizedBase}${path}`;
  }

  private isItemActive(
    path: string,
  ): boolean {
    const current =
      this.normalizePath(
        this.currentPath,
      );

    const target =
      this.normalizePath(
        this.getItemPath(
          path,
        ),
      );

    if (
      path === '/orders'
    ) {
      return (
        current === target ||
        current.startsWith(
          `${target}/`,
        )
      );
    }

    return current === target;
  }

  private normalizePath(
    path: string,
  ): string {
    const basePath =
      path
        .split('?')[0]
        ?.split('#')[0] ??
      path;

    if (
      basePath.length > 1 &&
      basePath.endsWith('/')
    ) {
      return basePath.slice(
        0,
        -1,
      );
    }

    return basePath;
  }

  private handleNavigation(
    event: MouseEvent,
    path: string,
  ): void {
    if (
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    ) {
      return;
    }

    event.preventDefault();

    const detail:
      NavigateDetail = {
      path,
      replace: false,
    };

    this.dispatchEvent(
      new CustomEvent<
        NavigateDetail
      >(
        APP_EVENTS.NAVIGATE,
        {
          detail,
          bubbles: true,
          composed: true,
        },
      ),
    );
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'elan-account-navigation':
      ElanAccountNavigation;
  }
}