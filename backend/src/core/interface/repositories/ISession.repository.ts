import { ISession } from "@/core/interface/models/ISession.model";

export interface ISessionRepository {
    createSession(data: Partial<ISession>): Promise<ISession>;
    findByRefreshToken(refreshToken: string): Promise<ISession | null>;
    deleteByRefreshToken(refreshToken: string): Promise<void>;
    deleteAllByUserId(userId: string): Promise<void>;
    deleteExpiredSessions(): Promise<void>;
}
