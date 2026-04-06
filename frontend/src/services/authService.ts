import { AxiosError } from "axios";
import { toast } from "react-hot-toast";
import api from "@/api/axios";
import type { UserInterface, INotificationView } from "@/interfaces";

const AUTH_ROUTES = {
  REGISTER: "/auth/register",
  LOGIN: "/auth/login",
};

export const AuthService = {
    registerUser: async (formData: any) => {
        try {
            const response = await api.post(AUTH_ROUTES.REGISTER, formData);
            return { data: response.data, error: null };
        } catch (error: unknown) {
            const err = error as AxiosError<{ error: string }>;
            const errorMessage =
                err.response?.data?.error || "Registration failed. Please try again.";
            toast.error(errorMessage);
            return { data: null, error: errorMessage };
        }
    },

    login: async (formData: any) => {
        try {
            const res = await api.post<{ success: boolean, message: string, data: { user: UserInterface, notifications: INotificationView[], accessToken: string } }>(AUTH_ROUTES.LOGIN, formData);
            const response = res.data;
            return { user: response.data.user, notifications: response.data.notifications, message: response.message, accessToken: response.data.accessToken, status: res.status };
        } catch (error: unknown) {
            const err = error as AxiosError<{ error: string }>;
            const errorMessage =
                err.response?.data?.error || "Login failed. Please try again.";
            throw new Error(errorMessage);
        }
    },
}