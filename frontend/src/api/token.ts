/**
 * The access token lives only in memory — never in localStorage/sessionStorage,
 * where any injected script could read it. After a page reload the session is
 * restored from the httpOnly refresh cookie (see AuthContext).
 */
let accessToken: string | null = null;

export const getAccessToken = () => accessToken;
export const setAccessToken = (token: string | null) => {
    accessToken = token;
};
