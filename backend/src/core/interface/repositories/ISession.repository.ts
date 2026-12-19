import { ISession } from "@/core/interface/models/ISession.model";

export interface ISessionRepository {
    createSession(data: Partial<ISession>): Promise<ISession>;
    findByTokenHash(tokenHash: string): Promise<ISession | null>;
    /** Atomically marks a session rotated. Returns false if it was already rotated. */
    markRotated(sessionId: string): Promise<boolean>;
    deleteByTokenHash(tokenHash: string): Promise<void>;
    deleteAllByUserId(userId: string): Promise<void>;
}
