import { Types } from "mongoose";
import { BaseRepository } from "@/repositories/base.repository";
import { UserModel } from "@/models/user.model";
import IUser from "@/core/interface/models/IUser.model";
import { IUserRepository } from "@/core/interface/repositories/IUser.repository";
import { Role } from "@/constants/roles.constant";

export class UserRepository extends BaseRepository<IUser> implements IUserRepository {
    constructor() {
        super(UserModel);
    }

    async createUser(user: Partial<IUser>): Promise<IUser> {
        return this.model.create(user);
    }

    async getUserById(id: string): Promise<IUser | null> {
        return this.findById(id);
    }

    async findByEmail(email: string): Promise<IUser | null> {
        return this.model.findOne({ email: email.toLowerCase() });
    }

    async findByEmailWithSecrets(email: string): Promise<IUser | null> {
        return this.model.findOne({ email: email.toLowerCase() }).select<IUser>("+password +failedLoginAttempts +lockUntil");
    }

    async listUsers(): Promise<IUser[]> {
        return this.model.find().sort({ createdAt: -1 });
    }

    async updateUser(id: string, data: Partial<Pick<IUser, "name" | "role" | "isBlocked">>): Promise<IUser | null> {
        return this.update(id, { $set: data });
    }

    async setPassword(id: string, password: string): Promise<IUser | null> {
        const user = await this.findById(id);
        if (!user) return null;
        user.password = password; // hashed by the pre-save hook
        user.failedLoginAttempts = 0;
        user.lockUntil = null;
        return user.save();
    }

    async recordFailedLogin(id: string, maxAttempts: number, lockMs: number): Promise<void> {
        const _id = new Types.ObjectId(id);
        const user = await this.model.findOneAndUpdate(
            { _id },
            { $inc: { failedLoginAttempts: 1 } },
            { new: true, projection: { failedLoginAttempts: 1 } }
        );
        if (user && user.failedLoginAttempts >= maxAttempts) {
            await this.model.updateOne({ _id }, { $set: { lockUntil: new Date(Date.now() + lockMs), failedLoginAttempts: 0 } });
        }
    }

    async recordSuccessfulLogin(id: string): Promise<void> {
        await this.model.updateOne({ _id: id }, { $set: { failedLoginAttempts: 0, lockUntil: null, lastLoginAt: new Date() } });
    }

    async countByRole(role: Role): Promise<number> {
        return this.model.countDocuments({ role, isBlocked: false });
    }
}
