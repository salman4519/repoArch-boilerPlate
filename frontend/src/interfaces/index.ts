/** Mirrors the backend's PublicUser. */
export interface UserInterface {
    _id: string;
    name: string;
    email: string;
    role: string;
    isBlocked: boolean;
}

export interface ApiResponse<T> {
    success: boolean;
    message?: string;
    data: T;
}

export interface ApiErrorBody {
    success: false;
    message: string;
    details?: { field: string; message: string }[];
}
