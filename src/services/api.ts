import axios, { type InternalAxiosRequestConfig } from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

interface AuthInterceptorCallbacks {
  getAccessToken: () => string | null;
  onTokenRefreshed: (token: string) => void;
  onAuthFailure: () => void;
}

interface RetryableRequest extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

let refreshPromise: Promise<string> | null = null;

export function installAuthInterceptors(callbacks: AuthInterceptorCallbacks) {
  const requestInterceptor = apiClient.interceptors.request.use((config) => {
    const token = callbacks.getAccessToken();

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  });

  const responseInterceptor = apiClient.interceptors.response.use(
    (response) => response,
    async (error) => {
      const originalRequest = error.config as RetryableRequest | undefined;

      if (
        error.response?.status !== 401 ||
        !originalRequest ||
        originalRequest._retry ||
        originalRequest.url?.includes("/api/auth/")
      ) {
        return Promise.reject(error);
      }

      originalRequest._retry = true;

      try {
        if (!refreshPromise) {
          refreshPromise = axios
            .post<{ accessToken: string }>(
              `${API_BASE_URL.replace(/\/$/, "")}/api/auth/refresh`,
              {},
              {
                withCredentials: true,
                timeout: 15000,
                headers: {
                  "Content-Type": "application/json",
                },
              },
            )
            .then((response) => {
              const newToken = response.data.accessToken;

              if (!newToken) {
                throw new Error(
                  "Refresh response did not contain an access token",
                );
              }

              callbacks.onTokenRefreshed(newToken);

              return newToken;
            })
            .catch((refreshError) => {
              callbacks.onAuthFailure();
              throw refreshError;
            })
            .finally(() => {
              refreshPromise = null;
            });
        }

        const newToken = await refreshPromise;

        originalRequest.headers.Authorization = `Bearer ${newToken}`;

        return apiClient(originalRequest);
      } catch (refreshError) {
        return Promise.reject(refreshError);
      }
    },
  );

  return () => {
    apiClient.interceptors.request.eject(requestInterceptor);
    apiClient.interceptors.response.eject(responseInterceptor);
  };
}
