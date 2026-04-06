export const HttpResponse = {
    FAILED_TO_UPDATE_USER_STATUS: "Failed to update user status",
};

export const AuthMessages = {
    // Validation
    MISSING_FIELDS: "Name, email, and password are required",
    MISSING_CREDENTIALS: "Email and password are required",

    // Auth flow
    REGISTER_SUCCESS: "Registration successful",
    LOGIN_SUCCESS: "Login successful",
    LOGOUT_SUCCESS: "Logged out successfully",
    LOGOUT_ALL_SUCCESS: "Logged out from all devices",
    TOKEN_REFRESHED: "Token refreshed successfully",

    // Errors
    EMAIL_ALREADY_EXISTS: "An account with this email already exists",
    INVALID_CREDENTIALS: "Invalid email or password",
    ACCOUNT_BLOCKED: "Your account has been blocked. Please contact support.",
    INVALID_REFRESH_TOKEN: "Invalid refresh token",
    SESSION_EXPIRED: "Session expired. Please login again.",
    NO_REFRESH_TOKEN: "Refresh token is required",
    UNAUTHORIZED: "Authentication required",
    USER_NOT_FOUND: "User not found",
};