// All requests go to /api/v1 on this site's own domain. In development Vite
// forwards them to the API; on Vercel a rewrite does. That keeps the refresh
// cookie first-party, so there is no CORS and no cross-site cookie problem.
const BASE = "/api/v1";

let accessToken: string | null = null;
let signedOutHandler: (() => void) | null = null;

export function setAccessToken(token: string | null) {
  accessToken = token;
}

export function setSignedOutHandler(handler: (() => void) | null) {
  signedOutHandler = handler;
}

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

function fallbackMessage(status: number): string {
  if (status === 0) return "We can't reach the server. Check your connection and try again.";
  if (status === 401) return "Your session has ended. Log in again.";
  if (status === 403) return "You don't have access to this.";
  if (status === 404) return "We couldn't find that.";
  if (status === 429) return "Too many attempts. Wait a few minutes and try again.";
  if (status >= 500) return "Something went wrong on our side. Try again in a moment.";
  return "That didn't work. Check what you entered and try again.";
}

function messageFrom(body: unknown, status: number): string {
  if (body && typeof body === "object" && "message" in body) {
    const m = (body as { message: unknown }).message;
    if (Array.isArray(m)) return m.join(". ");
    if (typeof m === "string" && m.length > 0) return m;
  }
  return fallbackMessage(status);
}

// One refresh at a time. The refresh token rotates, so two refreshes racing
// with the same cookie could look like token reuse and end the session.
let refreshing: Promise<string | null> | null = null;

export function refreshSession(): Promise<string | null> {
  if (!refreshing) {
    refreshing = (async () => {
      try {
        const res = await fetch(`${BASE}/auth/refresh`, {
          method: "POST",
          credentials: "same-origin",
        });
        if (!res.ok) {
          accessToken = null;
          return null;
        }
        const data = (await res.json()) as { accessToken?: string };
        accessToken = data.accessToken ?? null;
        return accessToken;
      } catch {
        return null;
      }
    })().finally(() => {
      refreshing = null;
    });
  }
  return refreshing;
}

type QueryValue = string | number | undefined;

type Options = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  query?: Record<string, QueryValue>;
  /** false for login, register and other routes that don't need a token */
  auth?: boolean;
};

function buildUrl(path: string, query?: Record<string, QueryValue>) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined && value !== "") params.set(key, String(value));
  }
  const qs = params.toString();
  return `${BASE}${path}${qs ? `?${qs}` : ""}`;
}

export async function api<T = unknown>(path: string, options: Options = {}): Promise<T> {
  const { method = "GET", body, query, auth = true } = options;
  const url = buildUrl(path, query);

  const send = () =>
    fetch(url, {
      method,
      credentials: "same-origin",
      headers: {
        ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
        ...(auth && accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });

  let res: Response;
  try {
    res = await send();
    if (res.status === 401 && auth) {
      const token = await refreshSession();
      if (token) {
        res = await send();
      } else {
        signedOutHandler?.();
      }
    }
  } catch {
    throw new ApiError(0, fallbackMessage(0));
  }

  const text = res.status === 204 ? "" : await res.text();
  let parsed: unknown = undefined;
  if (text) {
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = undefined;
    }
  }

  if (!res.ok) throw new ApiError(res.status, messageFrom(parsed, res.status));
  return parsed as T;
}
