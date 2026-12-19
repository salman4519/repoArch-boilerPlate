/** Per-project settings, read from Vite env vars (see .env.example). */
export const appConfig = {
    name: import.meta.env.VITE_APP_NAME || "RepoArch",
    apiBaseUrl: import.meta.env.VITE_API_BASE_URL || "http://localhost:4000/api",
    /** Must match the backend's ALLOW_PUBLIC_REGISTRATION. */
    allowRegistration: import.meta.env.VITE_ALLOW_REGISTRATION === "true",
};
