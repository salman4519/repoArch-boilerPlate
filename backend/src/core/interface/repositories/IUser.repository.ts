import { IUser } from "@/core/interface/models/IUser.model";

export interface IUserRepository {
    findByEmail(email: string): Promise<IUser | null>;
    getUserById(id: string): Promise<IUser | null>;
    createUser(user: Partial<IUser>): Promise<IUser>;
}
