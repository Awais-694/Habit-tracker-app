import axios from 'axios';
import type { InternalAxiosRequestConfig } from 'axios';

// 🎨 1. Create Base Axios Instance Linked with Node.js Backend Engine
const API = axios.create({
    baseURL: 'http://localhost:5000/api',
    timeout: 10000, // 10 seconds timeout safeguard
    headers: {
        'Content-Type': 'application/json',
    },
});

// 🎨 2. Request Interceptor Configuration
// This automatically injects the active user token before the request flies out to the server
API.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
        const token = localStorage.getItem('token');
        
        // Validation check: If token exists in security vault, inject it into Authorization Header
        if (token && config.headers) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        
        return config;
    },
    (error: unknown) => {
        // Handle runtime localized network trigger errors safely
        return Promise.reject(error);
    }
);

export default API;
