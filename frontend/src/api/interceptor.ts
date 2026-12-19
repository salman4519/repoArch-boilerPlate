import type { AxiosError, InternalAxiosRequestConfig } from "axios";
import api from "./axios";
import { getAccessToken, setAccessToken } from "./token";
import type { ApiResponse, UserInterface } from "@/interfaces";

type RetryConfig = InternalAxiosRequestConfig & { _retry?: boolean };

let refreshPromise: Promise<string | null> | null = null;
let onSessionExpired: () => void = () => {};
let installed = false;

/** Called by AuthContext so an expired session logs the user out of the UI. */
export const setSessionExpiredHandler = (fn: () => void) => {
    onSessionExpired = fn;
};

/** One refresh at a time: concurrent 401s wait for the same request. */
export function refreshAccessToken(): Promise<string | null> {
    refreshPromise ??= api
        .post<ApiResponse<{ accessToken: string; user: UserInterface }>>("/auth/refresh")
        .then((res) => {
            setAccessToken(res.data.data.accessToken);
            lastRefreshedUser = res.data.data.user;
            return res.data.data.accessToken;
        })
        .catch(() => {
            setAccessToken(null);
            return null;
        })
        .finally(() => {
            refreshPromise = null;
        });
    return refreshPromise;
}
export let lastRefreshedUser: UserInterface | null = null;

export const setupInterceptors = () => {
    if (installed) return; // StrictMode runs effects twice in development
    installed = true;

    api.interceptors.request.use((config) => {
        const token = getAccessToken();
        if (token) config.headers.Authorization = `Bearer ${token}`;
        return config;
    });

    api.interceptors.response.use(
        (response) => response,
        async (error: AxiosError) => {
            const original = error.config as RetryConfig | undefined;
            const isAuthCall = original?.url?.startsWith("/auth/");
            if (error.response?.status === 401 && original && !original._retry && !isAuthCall) {
                original._retry = true;
                const token = await refreshAccessToken();
                if (token) {
                    original.headers.Authorization = `Bearer ${token}`;
                    return api(original);
                }
                onSessionExpired();
            }
            return Promise.reject(error);
        }
    );
};
