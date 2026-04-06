export interface UserInterface {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: string;
    createdAt?: string;
    updatedAt?: string;
}

export interface INotificationView {
    id: string;
    message: string;
    read: boolean;
    createdAt: string;
}
