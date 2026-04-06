import { IUser } from "@/core/interface/models/IUser.model";

export interface TokenPair {
    accessToken: string;
    refreshToken: string;
}

export interface LoginResult {
    user: Pick<IUser, "_id" | "name" | "email" | "role">;
    tokens: TokenPair;
}

export interface IAuthService {
    register(data: {
        name: string;
        email: string;
        password: string;
        role?: IUser["role"];
    }): Promise<Pick<IUser, "_id" | "name" | "email" | "role">>;

    login(
        email: string,
        password: string,
        meta?: { userAgent?: string; ipAddress?: string }
    ): Promise<LoginResult>;

    refreshTokens(
        currentRefreshToken: string,
        meta?: { userAgent?: string; ipAddress?: string }
    ): Promise<TokenPair>;

    logout(refreshToken: string): Promise<void>;

    logoutAll(userId: string): Promise<void>;

    getCurrentUser(userId: string): Promise<Pick<IUser, "_id" | "name" | "email" | "role"> | null>;
}
