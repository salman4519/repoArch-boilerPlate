import { Role } from "@/constants/roles.constant";

/** Set by `authenticate` from the database (never trusted from the token alone). */
export interface AuthUser {
    userId: string;
    role: Role;
}

declare global {
    namespace Express {
        interface Request {
            user?: AuthUser;
        }
    }
}
