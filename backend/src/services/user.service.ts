import { IUserService } from "@/core/interface/services/IUser.service";
import { IUserRepository } from "@/core/interface/repositories/IUser.repository";
import { ISessionRepository } from "@/core/interface/repositories/ISession.repository";
import { PublicUser } from "@/core/interface/models/IUser.model";
import { toPublicUser } from "@/utils/user.util";
import { createHttpError } from "@/utils/http-error.utils";
import { HttpStatus } from "@/constants/status.constant";
import { AuthMessages } from "@/constants/response-message.constant";
import { Role } from "@/constants/roles.constant";

/** Admin user management. */
export class UserService implements IUserService {
    constructor(
        private userRepository: IUserRepository,
        private sessionRepository: ISessionRepository
    ) {}

    async list(): Promise<PublicUser[]> {
        return (await this.userRepository.listUsers()).map(toPublicUser);
    }

    async create(data: { name: string; email: string; password: string; role: Role }): Promise<PublicUser> {
        if (await this.userRepository.findByEmail(data.email)) {
            throw createHttpError(HttpStatus.CONFLICT, AuthMessages.EMAIL_ALREADY_EXISTS);
        }
        return toPublicUser(await this.userRepository.createUser(data));
    }

    async update(
        actorId: string,
        id: string,
        data: { name?: string; role?: Role; isBlocked?: boolean; password?: string }
    ): Promise<PublicUser> {
        if (actorId === id && (data.isBlocked === true || (data.role && data.role !== "admin"))) {
            throw createHttpError(HttpStatus.BAD_REQUEST, AuthMessages.CANNOT_MODIFY_SELF);
        }
        const { password, ...fields } = data;
        let user = await this.userRepository.updateUser(id, fields);
        if (!user) throw createHttpError(HttpStatus.NOT_FOUND, AuthMessages.USER_NOT_FOUND);
        if (password) user = (await this.userRepository.setPassword(id, password))!;

        // Blocking, a role change or a new password ends all of that user's sessions immediately.
        if (data.isBlocked || data.role || password) {
            await this.sessionRepository.deleteAllByUserId(id);
        }
        return toPublicUser(user);
    }
}
