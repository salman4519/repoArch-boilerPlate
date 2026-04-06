import { BaseRepository } from "@/repositories/base.repository";
import { SessionModel } from "@/models/session.model";
import { ISession } from "@/core/interface/models/ISession.model";
import { ISessionRepository } from "@/core/interface/repositories/ISession.repository";

export class SessionRepository
    extends BaseRepository<ISession>
    implements ISessionRepository
{
    constructor() {
        super(SessionModel);
    }

    async createSession(data: Partial<ISession>): Promise<ISession> {
        return this.model.create(data);
    }

    async findByRefreshToken(refreshToken: string): Promise<ISession | null> {
        return this.model.findOne({ refreshToken });
    }

    async deleteByRefreshToken(refreshToken: string): Promise<void> {
        await this.model.deleteOne({ refreshToken });
    }

    async deleteAllByUserId(userId: string): Promise<void> {
        await this.model.deleteMany({ userId });
    }

    async deleteExpiredSessions(): Promise<void> {
        await this.model.deleteMany({ expiresAt: { $lt: new Date() } });
    }
}
