////////////////////////////////////////////////////////////////////////////////
// Server-only client for the Mixue Scheduler backend (see fe-integration.md).
// Runs inside server functions, so the access token stays in the httpOnly
// session cookie and the browser never talks to the backend directly (no CORS
// or mixed-content issues).
////////////////////////////////////////////////////////////////////////////////

import { getAppSession } from '@/features/auth/api/session.server';

const DEFAULT_API_URL = 'http://localhost:3000/api';

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

type Query = Record<string, string | number | boolean | undefined | null>;

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  query?: Query;
  body?: unknown;
  /** Skip the Bearer token (login). */
  auth?: boolean;
  /** Use this token instead of the session's (right after login, before the cookie round-trips). */
  token?: string;
};

type ErrorBody = { message?: string | string[] };

function getBaseUrl() {
  return (process.env.API_URL ?? DEFAULT_API_URL).replace(/\/+$/, '');
}

/** Validation errors come back as `string[]`; always surface a single string. */
function toMessage(message: string | string[] | undefined, fallback: string) {
  if (Array.isArray(message)) return message.join(', ');
  return message || fallback;
}

/**
 * Calls the backend and returns the unwrapped `data` of `{ success, data }`.
 * Throws ApiError for non-2xx responses. A 401 on an authenticated call also
 * destroys the session so the next navigation lands on the sign-in page.
 */
export async function apiFetch<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', query, body, auth = true, token } = options;

  const url = new URL(`${getBaseUrl()}${path}`);
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined && value !== null && value !== '') {
      url.searchParams.set(key, String(value));
    }
  }

  const headers: Record<string, string> = { Accept: 'application/json' };
  // FormData: let fetch set the multipart boundary itself.
  const isFormData = body instanceof FormData;
  if (body !== undefined && !isFormData) headers['Content-Type'] = 'application/json';

  const session = await getAppSession();
  const bearer = token ?? (auth ? session.accessToken : undefined);
  if (bearer) headers.Authorization = `Bearer ${bearer}`;

  let response: Response;
  try {
    response = await fetch(url, {
      method,
      headers,
      body: body === undefined ? undefined : isFormData ? body : JSON.stringify(body)
    });
  } catch {
    throw new ApiError('Không thể kết nối tới máy chủ.', 503);
  }

  const payload = (await response.json().catch(() => null)) as ({ data?: T } & ErrorBody) | null;

  if (!response.ok) {
    if (response.status === 401 && auth) {
      session.destroy();
    }
    throw new ApiError(
      toMessage(payload?.message, `Yêu cầu thất bại (${response.status})`),
      response.status
    );
  }

  return payload?.data as T;
}

/**
 * Downloads a binary response (e.g. .xlsx) and returns it base64-encoded so it can cross the
 * server-function boundary; the browser rebuilds the Blob. The JWT stays on the server.
 */
export async function apiFetchFile(path: string, query?: Query): Promise<string> {
  const url = new URL(`${getBaseUrl()}${path}`);
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined && value !== null && value !== '') {
      url.searchParams.set(key, String(value));
    }
  }

  const session = await getAppSession();
  const headers: Record<string, string> = {};
  if (session.accessToken) headers.Authorization = `Bearer ${session.accessToken}`;

  let response: Response;
  try {
    response = await fetch(url, { headers });
  } catch {
    throw new ApiError('Không thể kết nối tới máy chủ.', 503);
  }

  if (!response.ok) {
    if (response.status === 401) session.destroy();
    const payload = (await response.json().catch(() => null)) as ErrorBody | null;
    throw new ApiError(
      toMessage(payload?.message, `Yêu cầu thất bại (${response.status})`),
      response.status
    );
  }

  return Buffer.from(await response.arrayBuffer()).toString('base64');
}
