import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";
import { API_BASE_URL } from "./constants";

interface FailedRequest {
  resolve: (value: unknown) => void;
  reject: (reason?: unknown) => void;
}

interface StoredAuth {
  state: {
    tokens?: {
      access: string;
      refresh: string;
    };
  };
}

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

let isRefreshing = false;
let failedQueue: FailedRequest[] = [];

function processQueue(error: unknown, token: string | null = null): void {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
}

function getStoredAuth(): StoredAuth | null {
  try {
    const stored = localStorage.getItem("auth-storage");
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
}

function getCsrfToken(): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(/(?:^|;\s*)csrftoken=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : null;
}

api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const stored = getStoredAuth();
    const token = stored?.state?.tokens?.access;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    const csrfToken = getCsrfToken();
    const method = config.method?.toUpperCase();
    if (csrfToken && method && !["GET", "HEAD", "OPTIONS", "TRACE"].includes(method)) {
      config.headers["X-CSRFToken"] = csrfToken;
    }

    return config;
  },
  (error) => Promise.reject(error),
);

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };
    if (!originalRequest) return Promise.reject(error);

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return api(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const stored = getStoredAuth();
        const refreshToken = stored?.state?.tokens?.refresh;
        if (!refreshToken) throw new Error("No refresh token available");

        const { data } = await axios.post<{ access: string }>(
          `${API_BASE_URL}/auth/token/refresh/`,
          { refresh: refreshToken },
        );

        const storedRaw = localStorage.getItem("auth-storage");
        if (storedRaw) {
          const parsed = JSON.parse(storedRaw);
          parsed.state.tokens.access = data.access;
          localStorage.setItem("auth-storage", JSON.stringify(parsed));
        }

        processQueue(null, data.access);
        originalRequest.headers.Authorization = `Bearer ${data.access}`;
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        localStorage.removeItem("auth-storage");
        const loginPath = "/auth/login";
        if (!window.location.pathname.startsWith(loginPath)) {
          window.location.href = loginPath;
        }
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  },
);

export default api;
