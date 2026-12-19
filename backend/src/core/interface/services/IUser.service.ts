import { PublicUser } from "@/core/interface/models/IUser.model";
import { Role } from "@/constants/roles.constant";

export interface IUserService {
    list(): Promise<PublicUser[]>;
    create(data: { name: string; email: string; password: string; role: Role }): Promise<PublicUser>;
    update(actorId: string, id: string, data: { name?: string; role?: Role; isBlocked?: boolean; password?: string }): Promise<PublicUser>;
}
