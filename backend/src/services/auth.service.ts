import { IAuthService, LoginResult, RequestMeta, TokenPair } from "@/core/interface/services/IAuth.service";
import { IUserRepository } from "@/core/interface/repositories/IUser.repository";
import { ISessionRepository } from "@/core/interface/repositories/ISession.repository";
import { PublicUser } from "@/core/interface/models/IUser.model";
import { comparePassword, DUMMY_HASH } from "@/utils/bcrypt.util";
import { generateAccessToken, generateRefreshToken, verifyRefreshToken, REFRESH_TOKEN_MAX_AGE_MS } from "@/utils/jwt.util";
import { sha256 } from "@/utils/crypto.util";
import { toPublicUser } from "@/utils/user.util";
import { createHttpError } from "@/utils/http-error.utils";
import { HttpStatus } from "@/constants/status.constant";
import { AuthMessages } from "@/constants/response-message.constant";
import { DEFAULT_ROLE } from "@/constants/roles.constant";
import { env } from "@/config/env.config";
import { Types } from "mongoose";

export const MAX_FAILED_LOGINS = 5;
export const LOCK_DURATION_MS = 15 * 60 * 1000;
/** Two tabs refreshing at the same moment may both present the same token. Allow that briefly. */
export const REFRESH_REUSE_GRACE_MS = 30 * 1000;

/**
 * AuthService — business logic for authentication.
 * Depends only on repository interfaces (Dependency Inversion), so it is testable and swappable.
 */
export class AuthService implements IAuthService {
    constructor(
        private userRepository: IUserRepository,
        private sessionRepository: ISessionRepository
    ) {}

    // ── Register (public self-registration, only if enabled) ────────────
    async register(data: { name: string; email: string; password: string }): Promise<PublicUser> {
        if (!env.ALLOW_PUBLIC_REGISTRATION) {
            throw createHttpError(HttpStatus.FORBIDDEN, AuthMessages.REGISTRATION_DISABLED);
        }
        const existing = await this.userRepository.findByEmail(data.email);
        if (existing) {
            throw createHttpError(HttpStatus.CONFLICT, AuthMessages.EMAIL_ALREADY_EXISTS);
        }
        // The role is never taken from the request: self-registered users get the default role.
        const user = await this.userRepository.createUser({
            name: data.name,
            email: data.email,
            password: data.password, // hashed by the pre-save hook
            role: DEFAULT_ROLE,
        });
        return toPublicUser(user);
    }

    // ── Login ──────────────────────────────────────────────
    async login(email: string, password: string, meta?: RequestMeta): Promise<LoginResult> {
        const user = await this.userRepository.findByEmailWithSecrets(email);

        // Always run a bcrypt compare so unknown emails take as long as known ones.
        const isMatch = await comparePassword(password, user?.password ?? DUMMY_HASH);

        if (!user?.password) {
            throw createHttpError(HttpStatus.UNAUTHORIZED, AuthMessages.INVALID_CREDENTIALS);
        }
        if (user.lockUntil && user.lockUntil > new Date()) {
            throw createHttpError(HttpStatus.TOO_MANY_REQUESTS, AuthMessages.ACCOUNT_LOCKED);
        }
        if (!isMatch) {
            await this.userRepository.recordFailedLogin(user._id.toString(), MAX_FAILED_LOGINS, LOCK_DURATION_MS);
            throw createHttpError(HttpStatus.UNAUTHORIZED, AuthMessages.INVALID_CREDENTIALS);
        }
        // Checked after the password so a blocked status is not revealed to someone guessing.
        if (user.isBlocked) {
            throw createHttpError(HttpStatus.FORBIDDEN, AuthMessages.ACCOUNT_BLOCKED);
        }

        await this.userRepository.recordSuccessfulLogin(user._id.toString());
        const tokens = await this.issueTokens(user._id.toString(), meta);
        return { user: toPublicUser(user), tokens };
    }

    // ── Refresh (rotation + reuse detection) ───────────────
    async refreshTokens(currentRefreshToken: string, meta?: RequestMeta): Promise<LoginResult> {
        let payload;
        try {
            payload = verifyRefreshToken(currentRefreshToken);
        } catch {
            throw createHttpError(HttpStatus.UNAUTHORIZED, AuthMessages.INVALID_REFRESH_TOKEN);
        }

        const session = await this.sessionRepository.findByTokenHash(sha256(currentRefreshToken));
        const reused =
            !session ||
            (session.rotatedAt && Date.now() - session.rotatedAt.getTime() > REFRESH_REUSE_GRACE_MS);
        if (reused) {
            // A valid-but-unknown or long-rotated token means it was stolen and replayed: end every session.
            await this.sessionRepository.deleteAllByUserId(payload.userId);
            throw createHttpError(HttpStatus.UNAUTHORIZED, AuthMessages.SESSION_EXPIRED);
        }

        // The user must still exist and not be blocked.
        const user = await this.userRepository.getUserById(payload.userId);
        if (!user || user.isBlocked) {
            await this.sessionRepository.deleteAllByUserId(payload.userId);
            throw createHttpError(HttpStatus.UNAUTHORIZED, AuthMessages.SESSION_EXPIRED);
        }

        await this.sessionRepository.markRotated(session._id.toString());
        return { user: toPublicUser(user), tokens: await this.issueTokens(payload.userId, meta) };
    }

    async logout(refreshToken: string): Promise<void> {
        await this.sessionRepository.deleteByTokenHash(sha256(refreshToken));
    }

    async logoutAll(userId: string): Promise<void> {
        await this.sessionRepository.deleteAllByUserId(userId);
    }

    async getCurrentUser(userId: string): Promise<PublicUser | null> {
        const user = await this.userRepository.getUserById(userId);
        return user ? toPublicUser(user) : null;
    }

    private async issueTokens(userId: string, meta?: RequestMeta): Promise<TokenPair> {
        const accessToken = generateAccessToken({ userId });
        const refreshToken = generateRefreshToken({ userId });
        await this.sessionRepository.createSession({
            userId: new Types.ObjectId(userId),
            tokenHash: sha256(refreshToken),
            userAgent: meta?.userAgent?.slice(0, 300),
            ipAddress: meta?.ipAddress,
            expiresAt: new Date(Date.now() + REFRESH_TOKEN_MAX_AGE_MS),
        });
        return { accessToken, refreshToken };
    }
}
