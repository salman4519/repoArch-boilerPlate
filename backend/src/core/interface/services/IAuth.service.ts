import { PublicUser } from "@/core/interface/models/IUser.model";

export interface TokenPair {
    accessToken: string;
    refreshToken: string;
}

export interface LoginResult {
    user: PublicUser;
    tokens: TokenPair;
}

export interface RequestMeta {
    userAgent?: string;
    ipAddress?: string;
}

export interface IAuthService {
    register(data: { name: string; email: string; password: string }): Promise<PublicUser>;
    login(email: string, password: string, meta?: RequestMeta): Promise<LoginResult>;
    refreshTokens(currentRefreshToken: string, meta?: RequestMeta): Promise<LoginResult>;
    logout(refreshToken: string): Promise<void>;
    logoutAll(userId: string): Promise<void>;
    getCurrentUser(userId: string): Promise<PublicUser | null>;
}
