export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
    public code = 'upstream_error',
    public retryAfterSec?: number,
  ) {
    super(message);
  }
}

export const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function assertUuid(value: string, what = 'id'): string {
  if (!UUID_RE.test(value)) throw new HttpError(400, `Invalid ${what}`, 'bad_request');
  return value.toLowerCase();
}
