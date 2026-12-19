export const HttpResponse = {
    NOT_FOUND: "Not found",
    VALIDATION_FAILED: "Validation failed",
    INTERNAL_ERROR: "Internal server error",
    ALREADY_EXISTS: "This record already exists",
    INVALID_ID: "Invalid id",
    PAYLOAD_TOO_LARGE: "Request is too large",
    MALFORMED_JSON: "Malformed JSON body",
    TOO_MANY_REQUESTS: "Too many requests, please try again later",
    FORBIDDEN: "Insufficient permissions",
};

export const AuthMessages = {
    // Auth flow
    REGISTER_SUCCESS: "Registration successful",
    REGISTRATION_DISABLED: "Registration is disabled. Ask an administrator for an account.",
    LOGIN_SUCCESS: "Login successful",
    LOGOUT_SUCCESS: "Logged out successfully",
    LOGOUT_ALL_SUCCESS: "Logged out from all devices",
    TOKEN_REFRESHED: "Token refreshed successfully",

    // Errors
    EMAIL_ALREADY_EXISTS: "An account with this email already exists",
    INVALID_CREDENTIALS: "Invalid email or password",
    ACCOUNT_BLOCKED: "Your account has been blocked. Please contact support.",
    ACCOUNT_LOCKED: "Too many failed attempts. Account locked for 15 minutes.",
    INVALID_REFRESH_TOKEN: "Invalid refresh token",
    SESSION_EXPIRED: "Session expired. Please login again.",
    NO_REFRESH_TOKEN: "Refresh token is required",
    UNAUTHORIZED: "Authentication required",
    INVALID_ACCESS_TOKEN: "Invalid or expired access token",
    USER_NOT_FOUND: "User not found",
    CANNOT_MODIFY_SELF: "You cannot block or demote your own account",
};

export const UserMessages = {
    CREATED: "User created",
    UPDATED: "User updated",
};
