
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

interface ApiOptions extends RequestInit {
  token?: string | null;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  token?: string;
  user?: T;
}

interface RefreshResponse {
  success: boolean;
  message: string;
  token: string;
  user: unknown;
}

let accessToken: string | null = null;

let refreshPromise: Promise<RefreshResponse | null> | null = null;

const tokenListeners = new Set<(token: string | null) => void>();

export const setAccessToken = (token: string | null) => {
  accessToken = token;

  tokenListeners.forEach((listener) => listener(token));
};

export const getAccessToken = () => accessToken;

export const subscribeToAccessToken = (
  listener: (token: string | null) => void
) => {
  tokenListeners.add(listener);

  return () => {
    tokenListeners.delete(listener);
  };
};

const refreshAccessToken = async (): Promise<RefreshResponse | null> => {
  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = (async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        setAccessToken(null);
        return null;
      }

      const result: RefreshResponse = await response.json();

      if (!result.success || !result.token) {
        setAccessToken(null);
        return null;
      }

      setAccessToken(result.token);

      return result;
    } catch {
      setAccessToken(null);
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
};

export const apiRequest = async <T = unknown>(
  endpoint: string,
  options: ApiOptions = {}
): Promise<T> => {
  const { token, headers, ...requestOptions } = options;

  const currentToken = accessToken ?? token ?? null;

  const makeRequest = (requestToken: string | null) =>
    fetch(`${API_BASE_URL}${endpoint}`, {
      ...requestOptions,
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...(requestToken
          ? { Authorization: `Bearer ${requestToken}` }
          : {}),
        ...headers,
      },
    });

  let response = await makeRequest(currentToken);

  const excludedEndpoints = [
    "/auth/login",
    "/auth/register",
    "/auth/refresh",
    "/auth/logout",
    "/auth/change-password",
  ];

  const shouldRefresh =
    response.status === 401 &&
    !excludedEndpoints.includes(endpoint);

  if (shouldRefresh) {
    const refreshed = await refreshAccessToken();

    if (refreshed?.token) {
      response = await makeRequest(refreshed.token);
    }
  }

  const result = await response.json().catch(() => ({
    success: false,
    message: "The server returned an invalid response.",
  }));

  if (!response.ok) {
    throw new Error(
      result.message || "Something went wrong. Please try again."
    );
  }

  return result as T;
};
