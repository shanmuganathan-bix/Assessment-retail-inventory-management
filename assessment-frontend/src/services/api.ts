
import axios from 'axios';
import type { InternalAxiosRequestConfig } from 'axios';

const API_BASE_URL =
    import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

declare module 'axios' {
    interface InternalAxiosRequestConfig {
        _retry?: boolean;
    }
}

const api = axios.create({
    baseURL: API_BASE_URL,
    withCredentials: true,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Shared refresh promise prevents multiple simultaneous refresh requests.
let refreshPromise: Promise<void> | null = null;

// Automatically refresh expired access-token cookies.
api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config as
            | InternalAxiosRequestConfig
            | undefined;

        if (
            error.response?.status !== 401 ||
            !originalRequest ||
            originalRequest._retry ||
            originalRequest.url?.includes('/auth/login') ||
            originalRequest.url?.includes('/auth/refresh') ||
            originalRequest.url?.includes('/auth/logout')
        ) {
            return Promise.reject(error);
        }

        originalRequest._retry = true;

        try {
            if (!refreshPromise) {
                refreshPromise = axios
                    .post(
                        `${API_BASE_URL}/auth/refresh`,
                        {},
                        {
                            withCredentials: true,
                        }
                    )
                    .then(() => undefined)
                    .finally(() => {
                        refreshPromise = null;
                    });
            }

            await refreshPromise;

            // Retry original request using the newly set cookies.
            return api(originalRequest);

        } catch (refreshError) {
            return Promise.reject(refreshError);
        }
    }
);

export default api;
