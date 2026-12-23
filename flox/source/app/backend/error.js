import config from '../config';

// Shaped like an axios error, because that is what the components expect.
export class HttpError extends Error {
  constructor(status, key) {
    const text = config.language[key] || key;

    super(text);
    this.status = status;
    this.response = { status, data: text };
  }
}

export function notify(text) {
  window.dispatchEvent(new CustomEvent('flox-notice', { detail: text }));
}
