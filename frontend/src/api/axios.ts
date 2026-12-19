import axios from "axios";
import { appConfig } from "@/config/app.config";

const api = axios.create({
    baseURL: appConfig.apiBaseUrl,
    withCredentials: true, // send the httpOnly refresh cookie to /auth endpoints
    timeout: 15000,
    headers: { "X-Requested-With": "XMLHttpRequest" }, // CSRF guard expected by the API
});

export default api;
