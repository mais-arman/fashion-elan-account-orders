import {
  LitElement,
  css,
  html,
} from 'lit';

import {
  customElement,
  property,
} from 'lit/decorators.js';

@customElement('elan-skip-link')
export class ElanSkipLink extends LitElement {
  @property({
    type: String,
  })
  targetId =
    'elan-main-content';

  @property({
    type: String,
  })
  label =
    'Skip to main content';

  static styles = css`
    :host {
      display: block;
    }

    .skip-link {
      position: fixed;
      z-index: 2000;
      top: 12px;
      left: 12px;
      border-radius: 10px;
      background:
        var(
          --elan-color-primary,
          #7b1e3a
        );
      padding: 12px 16px;
      color: #ffffff;
      font-family:
        Roboto,
        sans-serif;
      font-size: 0.9rem;
      font-weight: 700;
      text-decoration: none;
      transform:
        translateY(
          calc(-100% - 24px)
        );
      transition:
        transform 150ms ease;
    }

    .skip-link:focus {
      outline: 3px solid
        rgb(
          200 162 122 /
          80%
        );
      outline-offset: 3px;
      transform:
        translateY(0);
    }

    @media (
      prefers-reduced-motion:
        reduce
    ) {
      .skip-link {
        transition: none;
      }
    }
  `;

  render() {
    return html`
      <a
        class="skip-link"
        href=${`#${this.targetId}`}
        @click=${this.handleClick}
      >
        ${this.label}
      </a>
    `;
  }

  private handleClick(
    event: MouseEvent,
  ): void {
    event.preventDefault();

    const target =
      document.getElementById(
        this.targetId,
      );

    if (!target) {
      return;
    }

    if (
      !target.hasAttribute(
        'tabindex',
      )
    ) {
      target.setAttribute(
        'tabindex',
        '-1',
      );
    }

    target.focus();

    target.scrollIntoView({
      behavior:
        this.prefersReducedMotion()
          ? 'auto'
          : 'smooth',

      block: 'start',
    });
  }

  private prefersReducedMotion():
    boolean {
    return window
      .matchMedia(
        '(prefers-reduced-motion: reduce)',
      )
      .matches;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'elan-skip-link':
      ElanSkipLink;
  }
}