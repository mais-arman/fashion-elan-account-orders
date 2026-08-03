import { LitElement, css, html } from 'lit';
import { customElement, property } from 'lit/decorators.js';

export type ElanPageContainerSize =
  | 'narrow'
  | 'medium'
  | 'wide'
  | 'full';

@customElement('elan-page-container')
export class ElanPageContainer extends LitElement {
  @property({ type: String, reflect: true })
  size: ElanPageContainerSize = 'wide';

  static styles = css`
    :host {
      display: block;
      width: 100%;
      box-sizing: border-box;
    }

    .container {
      width: 100%;
      max-width: 1200px;
      margin-inline: auto;
      padding: 32px;
      box-sizing: border-box;
    }

    :host([size='narrow']) .container {
      max-width: 720px;
    }

    :host([size='medium']) .container {
      max-width: 960px;
    }

    :host([size='wide']) .container {
      max-width: 1200px;
    }

    :host([size='full']) .container {
      max-width: none;
    }

    @media (max-width: 768px) {
      .container {
        padding: 24px 20px;
      }
    }

    @media (max-width: 480px) {
      .container {
        padding: 20px 16px;
      }
    }
  `;

  render() {
    return html`
      <div class="container">
        <slot></slot>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'elan-page-container': ElanPageContainer;
  }
}