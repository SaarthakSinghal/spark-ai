import { logger } from "./logger";

export interface ApiResponse<T = any> {
  data?: T;
  error?: string;
  success?: boolean;
}

export interface FetchOptions extends RequestInit {
  showToast?: boolean;
  componentName?: string;
}

// CSRF token cache
let csrfToken: string | null = null;
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3002";

/**
 * Fetches a CSRF token from the backend
 * @returns The CSRF token string
 */
export async function getCsrfToken(): Promise<string | null> {
  try {
    const response = await fetch(`${API_URL}/auth/csrf-token`, {
      method: "GET",
      credentials: "include",
    });

    if (!response.ok) {
      logger.error(
        "Failed to fetch CSRF token",
        { status: response.status },
        "getCsrfToken"
      );
      return null;
    }

    const data = await response.json();
    csrfToken = data.csrfToken || null;
    return csrfToken;
  } catch (error: any) {
    logger.error("Error fetching CSRF token", error, "getCsrfToken");
    return null;
  }
}

/**
 * Clears the cached CSRF token
 */
export function clearCsrfToken(): void {
  csrfToken = null;
}

const DEFAULT_ERROR_MESSAGES: Record<number, string> = {
  400: "Bad request - please check your input",
  401: "Unauthorized - please sign in",
  403: "Forbidden - you don't have permission",
  404: "Not found",
  429: "Too many requests - please try again later",
  500: "Server error - please try again later",
  503: "Service unavailable - please try again later",
};

export async function apiCall<T = any>(
  url: string,
  options: FetchOptions = {}
): Promise<ApiResponse<T>> {
  const {
    showToast = false,
    componentName = "apiCall",
    ...fetchOptions
  } = options;

  try {
    // For state-changing requests (POST, PUT, DELETE), include CSRF token
    const method = (
      options.method ||
      fetchOptions.method ||
      "GET"
    ).toUpperCase();
    const needsCsrf = ["POST", "PUT", "DELETE", "PATCH"].includes(method);

    // Skip CSRF for public auth routes
    const isPublicAuthRoute =
      url.includes("/auth/signup") ||
      url.includes("/auth/login") ||
      url.includes("/auth/csrf-token");

    if (needsCsrf && !isPublicAuthRoute) {
      // Fetch CSRF token if not cached
      if (!csrfToken) {
        csrfToken = await getCsrfToken();
      }

      // Add CSRF token to headers
      if (csrfToken) {
        fetchOptions.headers = {
          ...fetchOptions.headers,
          "X-CSRF-Token": csrfToken,
        };
      }
    }

    logger.info(`API Request: ${method} ${url}`, undefined, componentName);

    const response = await fetch(url, {
      ...fetchOptions,
      credentials: fetchOptions.credentials || "include",
    });

    logger.info(
      `API Response: ${response.status} ${response.statusText}`,
      { url, status: response.status },
      componentName
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));

      // If CSRF token is invalid, clear cache and retry once
      if (response.status === 403 && errorData.error?.includes("CSRF")) {
        logger.warn(
          "CSRF token invalid, fetching new token",
          undefined,
          componentName
        );
        csrfToken = null;
        const newToken = await getCsrfToken();

        if (newToken && needsCsrf && !isPublicAuthRoute) {
          // Retry the request with new token
          const retryResponse = await fetch(url, {
            ...fetchOptions,
            credentials: fetchOptions.credentials || "include",
            headers: {
              ...fetchOptions.headers,
              "X-CSRF-Token": newToken,
            },
          });

          if (retryResponse.ok) {
            const data = await retryResponse.json();
            logger.info(`API Success (retry)`, { url, data }, componentName);
            return {
              data,
              success: true,
            };
          }
        }
      }

      const errorMessage =
        errorData.error ||
        DEFAULT_ERROR_MESSAGES[response.status] ||
        `Request failed with status ${response.status}`;

      logger.error(
        `API Error: ${errorMessage}`,
        {
          url,
          status: response.status,
          statusText: response.statusText,
          error: errorData,
        },
        componentName
      );

      return {
        error: errorMessage,
        success: false,
      };
    }

    const data = await response.json();
    logger.info(`API Success`, { url, data }, componentName);

    return {
      data,
      success: true,
    };
  } catch (error: any) {
    const isNetworkError =
      error.name === "TypeError" && error.message.includes("fetch");
    const errorMessage = isNetworkError
      ? "Network error - unable to connect to server. Please check if the backend is running."
      : error.message || "An unexpected error occurred";

    logger.error(
      `API Exception: ${errorMessage}`,
      { url, error: error.message, stack: error.stack },
      componentName
    );

    return {
      error: errorMessage,
      success: false,
    };
  }
}

export async function apiGet<T = any>(
  url: string,
  options: Omit<FetchOptions, "method"> = {}
) {
  return apiCall<T>(url, { ...options, method: "GET" });
}

export async function apiPost<T = any>(
  url: string,
  data?: any,
  options: Omit<FetchOptions, "method" | "body"> = {}
) {
  return apiCall<T>(url, {
    ...options,
    method: "POST",
    body: JSON.stringify(data || {}),
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });
}

export async function apiPut<T = any>(
  url: string,
  data?: any,
  options: Omit<FetchOptions, "method" | "body"> = {}
) {
  return apiCall<T>(url, {
    ...options,
    method: "PUT",
    body: JSON.stringify(data || {}),
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });
}

export async function apiDelete<T = any>(
  url: string,
  options: Omit<FetchOptions, "method"> = {}
) {
  return apiCall<T>(url, { ...options, method: "DELETE" });
}
