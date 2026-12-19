import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { setAccessToken } from "@/api/token";
import { lastRefreshedUser, refreshAccessToken, setSessionExpiredHandler, setupInterceptors } from "@/api/interceptor";
import { AuthService } from "@/services/authService";
import type { UserInterface } from "@/interfaces";

interface AuthContextValue {
    user: UserInterface | null;
    loading: boolean;
    login: (email: string, password: string) => Promise<UserInterface>;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<UserInterface | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        setupInterceptors();
        setSessionExpiredHandler(() => {
            setAccessToken(null);
            setUser(null);
        });
        // Restore the session after a reload using the httpOnly refresh cookie.
        refreshAccessToken()
            .then((token) => setUser(token ? lastRefreshedUser : null))
            .finally(() => setLoading(false));
    }, []);

    const login = useCallback(async (email: string, password: string) => {
        const data = await AuthService.login({ email, password });
        setAccessToken(data.accessToken);
        setUser(data.user);
        return data.user;
    }, []);

    const logout = useCallback(async () => {
        await AuthService.logout().catch(() => undefined);
        setAccessToken(null);
        setUser(null);
    }, []);

    return <AuthContext.Provider value={{ user, loading, login, logout }}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
    return ctx;
}
