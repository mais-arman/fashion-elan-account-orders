export function dispatchAppEvent<T>(
  eventName: string,
  detail: T,
  options: {
    cancelable?: boolean;
  } = {},
): boolean {
  return window.dispatchEvent(
    new CustomEvent<T>(eventName, {
      detail,
      bubbles: true,
      composed: true,
      cancelable: options.cancelable ?? false,
    }),
  );
}

export function listenToAppEvent<T>(
  eventName: string,
  listener: (detail: T) => void,
): () => void {
  const handler = (event: Event): void => {
    const customEvent = event as CustomEvent<T>;
    listener(customEvent.detail);
  };

  window.addEventListener(eventName, handler);

  return (): void => {
    window.removeEventListener(eventName, handler);
  };
}