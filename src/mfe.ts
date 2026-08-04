import 'material-symbols';
import './styles/document.css';
import './app/account-app';

export const ELAN_ACCOUNT_ELEMENT_NAME = 'elan-account-app';

export const isElanAccountRegistered = (): boolean =>
  customElements.get(ELAN_ACCOUNT_ELEMENT_NAME) !== undefined;