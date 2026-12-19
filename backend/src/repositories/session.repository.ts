import { BaseRepository } from "@/repositories/base.repository";
import { SessionModel } from "@/models/session.model";
import { ISession } from "@/core/interface/models/ISession.model";
import { ISessionRepository } from "@/core/interface/repositories/ISession.repository";

export class SessionRepository extends BaseRepository<ISession> implements ISessionRepository {
    constructor() {
        super(SessionModel);
    }

    async createSession(data: Partial<ISession>): Promise<ISession> {
        return this.model.create(data);
    }

    async findByTokenHash(tokenHash: string): Promise<ISession | null> {
        return this.model.findOne({ tokenHash });
    }

    async markRotated(sessionId: string): Promise<boolean> {
        const res = await this.model.updateOne({ _id: sessionId, rotatedAt: null }, { $set: { rotatedAt: new Date() } });
        return res.modifiedCount === 1;
    }

    async deleteByTokenHash(tokenHash: string): Promise<void> {
        await this.model.deleteOne({ tokenHash });
    }

    async deleteAllByUserId(userId: string): Promise<void> {
        await this.model.deleteMany({ userId });
    }
}
