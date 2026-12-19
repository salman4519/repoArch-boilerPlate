import { IUser } from "@/core/interface/models/IUser.model";
import { Role } from "@/constants/roles.constant";

export interface IUserRepository {
    findByEmail(email: string): Promise<IUser | null>;
    /** Includes password and lockout fields — only for the login flow. */
    findByEmailWithSecrets(email: string): Promise<IUser | null>;
    getUserById(id: string): Promise<IUser | null>;
    createUser(user: Partial<IUser>): Promise<IUser>;
    listUsers(): Promise<IUser[]>;
    updateUser(id: string, data: Partial<Pick<IUser, "name" | "role" | "isBlocked">>): Promise<IUser | null>;
    setPassword(id: string, password: string): Promise<IUser | null>;
    recordFailedLogin(id: string, maxAttempts: number, lockMs: number): Promise<void>;
    recordSuccessfulLogin(id: string): Promise<void>;
    countByRole(role: Role): Promise<number>;
}
