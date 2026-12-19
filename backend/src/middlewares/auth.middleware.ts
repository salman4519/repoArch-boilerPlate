import { Request, Response, NextFunction } from "express";
import { verifyAccessToken } from "@/utils/jwt.util";
import { HttpStatus } from "@/constants/status.constant";
import { AuthMessages, HttpResponse } from "@/constants/response-message.constant";
import { createHttpError } from "@/utils/http-error.utils";
import { UserRepository } from "@/repositories/user.repository";
import { Role } from "@/constants/roles.constant";

const users = new UserRepository();

/**
 * Verifies the access token, then loads the user from the database so that
 * blocking a user or changing their role takes effect on the very next request.
 */
export async function authenticate(req: Request, _res: Response, next: NextFunction): Promise<void> {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith("Bearer ")) {
        throw createHttpError(HttpStatus.UNAUTHORIZED, AuthMessages.UNAUTHORIZED);
    }

    let userId: string;
    try {
        userId = verifyAccessToken(authHeader.slice(7)).userId;
    } catch {
        throw createHttpError(HttpStatus.UNAUTHORIZED, AuthMessages.INVALID_ACCESS_TOKEN);
    }

    const user = await users.getUserById(userId);
    if (!user || user.isBlocked) {
        throw createHttpError(HttpStatus.UNAUTHORIZED, AuthMessages.INVALID_ACCESS_TOKEN);
    }

    req.user = { userId, role: user.role };
    next();
}

/** Restricts a route to the given roles. Use after `authenticate`. */
export function authorize(...roles: Role[]) {
    return (req: Request, _res: Response, next: NextFunction): void => {
        if (!req.user || !roles.includes(req.user.role)) {
            throw createHttpError(HttpStatus.FORBIDDEN, HttpResponse.FORBIDDEN);
        }
        next();
    };
}
