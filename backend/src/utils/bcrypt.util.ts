import bcrypt from "bcryptjs";

const COST = 12;

export async function hashPassword(value: string): Promise<string> {
    return bcrypt.hash(value, COST);
}

export async function comparePassword(password: string, hashedPassword: string): Promise<boolean> {
    return bcrypt.compare(password, hashedPassword);
}

/**
 * A real hash compared against when the user does not exist, so a login for an unknown
 * email takes as long as one for a known email (prevents user enumeration by timing).
 */
export const DUMMY_HASH = bcrypt.hashSync("dummy-password-for-timing", COST);
