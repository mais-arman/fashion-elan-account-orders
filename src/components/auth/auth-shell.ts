import { LitElement, css, html } from 'lit';
import {
  customElement,
  property,
} from 'lit/decorators.js';

import authHeroUrl from '../../assets/images/auth-fashion-hero.webp';
import { globalStyles } from '../../styles/global-styles';

@customElement('elan-auth-shell')
export class ElanAuthShell extends LitElement {
  @property({ type: String })
  imageAlt =
    'Elegant fashion collection from ELAN';

  static styles = [
    ...globalStyles,
    css`
      :host {
        min-height: 100vh;
      }

      .auth-layout {
        display: grid;
        min-height: 100vh;
        grid-template-columns: minmax(360px, 42%) 1fr;
        background: var(--elan-color-background);
      }

      .visual-panel {
        position: relative;
        min-height: 100vh;
        overflow: hidden;
        background: var(--elan-color-primary);
      }

      .visual-image {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }

      .visual-overlay {
        position: absolute;
        inset: 0;
        display: flex;
        flex-direction: column;
        justify-content: flex-end;
        padding: var(--elan-space-6);
        color: #ffffff;
        background:
          linear-gradient(
            180deg,
            rgb(33 10 20 / 8%) 10%,
            rgb(55 12 29 / 72%) 100%
          );
      }

      .brand {
        margin-bottom: var(--elan-space-2);
        font-size: var(--elan-font-size-xl);
        font-weight: var(--elan-font-weight-bold);
        letter-spacing: 0.18em;
      }

      .visual-title {
        max-width: 440px;
        margin-bottom: var(--elan-space-1);
        font-size: clamp(
          1.75rem,
          3vw,
          var(--elan-font-size-3xl)
        );
        line-height: 1.15;
      }

      .visual-description {
        max-width: 420px;
        margin-bottom: 0;
        color: rgb(255 255 255 / 88%);
      }

      .form-panel {
        display: grid;
        min-width: 0;
        place-items: center;
        padding:
          var(--elan-space-5)
          clamp(24px, 7vw, 104px);
      }

      .form-container {
        width: min(100%, 470px);
      }

      @media (max-width: 900px) {
        .auth-layout {
          grid-template-columns: 1fr;
        }

        .visual-panel {
          min-height: 260px;
          height: 32vh;
        }

        .visual-overlay {
          padding: var(--elan-space-3);
        }

        .visual-description {
          display: none;
        }

        .form-panel {
          padding:
            var(--elan-space-4)
            var(--elan-space-3);
        }
      }

      @media (max-width: 560px) {
        .visual-panel {
          min-height: 170px;
          height: 22vh;
        }

        .visual-title {
          font-size: 1.5rem;
        }

        .form-panel {
          align-items: start;
          padding:
            var(--elan-space-3)
            var(--elan-space-2)
            var(--elan-space-5);
        }
      }
    `,
  ];

  render() {
    return html`
      <div class="auth-layout">
        <aside class="visual-panel">
          <img
            class="visual-image"
            src=${authHeroUrl}
            alt=${this.imageAlt}
          />

          <div class="visual-overlay">
            <div class="brand">ELAN</div>

            <h2 class="visual-title">
              Style that feels like you.
            </h2>

            <p class="visual-description">
              Discover thoughtfully selected fashion for
              every moment and every expression.
            </p>
          </div>
        </aside>

        <main class="form-panel">
          <div class="form-container">
            <slot></slot>
          </div>
        </main>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'elan-auth-shell': ElanAuthShell;
  }
}