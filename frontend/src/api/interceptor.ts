import api from './axios';

export const setupInterceptors = () => {
    api.interceptors.request.use(
        (config) => {
            const token = localStorage.getItem('accessToken');
            if (token) {
                config.headers['Authorization'] = `Bearer ${token}`;
            }
            return config;
        },
        (error) => {
            return Promise.reject(error);
        }
    );

    api.interceptors.response.use(
        (response) => response,
        async (error) => {
            if (error.response?.status === 401) {
                // handle unauthorized error
                localStorage.removeItem('accessToken');
                localStorage.removeItem('user');
                // You can add logic to redirect to login if necessary
            }
            return Promise.reject(error);
        }
    );
};