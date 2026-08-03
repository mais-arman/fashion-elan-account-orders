import { LitElement, css, html } from 'lit';
import { customElement } from 'lit/decorators.js';

import '@material/web/button/filled-button.js';
import '@material/web/icon/icon.js';

@customElement('elan-account-app')
export class ElanAccountApp extends LitElement {
  static styles = css`
    :host {
      display: block;
      min-height: 100vh;
      background: #fff9f6;
      color: #211a1d;
      font-family: 'Roboto', Arial, sans-serif;
    }

    main {
      display: grid;
      min-height: 100vh;
      place-items: center;
      padding: 24px;
    }

    section {
      width: min(100%, 640px);
      padding: 32px;
      border: 1px solid #eadde1;
      border-radius: 16px;
      background: #ffffff;
      box-shadow: 0 8px 24px rgb(33 26 29 / 10%);
    }

    .brand {
      color: #7b1e3a;
      font-weight: 700;
      letter-spacing: 0.1em;
    }

    md-filled-button {
      --md-filled-button-container-color: #7b1e3a;
      --md-filled-button-label-text-color: #ffffff;
    }
  `;

  render() {
    return html`
      <main>
        <section>
          <p class="brand">ELAN</p>

          <h1>Account & Orders</h1>

          <p>
            The Lit microfrontend foundation is running
            successfully.
          </p>

          <md-filled-button>
            Foundation ready
          </md-filled-button>
        </section>
      </main>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'elan-account-app': ElanAccountApp;
  }
}