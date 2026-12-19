import { AxiosError } from "axios";
import api from "@/api/axios";
import type { ApiErrorBody, ApiResponse, UserInterface } from "@/interfaces";

const AUTH_ROUTES = {
    REGISTER: "/auth/register",
    LOGIN: "/auth/login",
    LOGOUT: "/auth/logout",
    ME: "/auth/me",
};

/** Turns an API error into a readable message (the API sends `{ message, details? }`). */
export function errorMessage(error: unknown, fallback: string): string {
    const err = error as AxiosError<ApiErrorBody>;
    const body = err.response?.data;
    if (body?.details?.length) return body.details.map((d) => d.message).join(", ");
    return body?.message || (err.code === "ERR_NETWORK" ? "Cannot reach the server" : fallback);
}

export const AuthService = {
    registerUser: async (formData: { name: string; email: string; password: string }) => {
        const res = await api.post<ApiResponse<UserInterface>>(AUTH_ROUTES.REGISTER, formData);
        return res.data;
    },

    login: async (formData: { email: string; password: string }) => {
        const res = await api.post<ApiResponse<{ user: UserInterface; accessToken: string }>>(AUTH_ROUTES.LOGIN, formData);
        return res.data.data;
    },

    logout: async () => {
        await api.post(AUTH_ROUTES.LOGOUT);
    },

    me: async () => {
        const res = await api.get<ApiResponse<UserInterface>>(AUTH_ROUTES.ME);
        return res.data.data;
    },
};
