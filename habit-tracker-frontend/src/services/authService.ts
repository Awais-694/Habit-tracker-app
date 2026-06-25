import API from './api';
import type { IUser } from '../types';

// Strict Server Response Blueprints
interface IAuthResponse {
    success: boolean;
    message: string;
    token: string;
    user: IUser;
}

export const authService = {
    // 🚀 Register Service Trigger
    register: async (username: string, email: string, password: string): Promise<IAuthResponse> => {
        const response = await API.post<IAuthResponse>('/auth/register', { username, email, password });
        return response.data;
    },

    // 🚀 Login Service Trigger
    login: async (email: string, password: string): Promise<IAuthResponse> => {
        const response = await API.post<IAuthResponse>('/auth/login', { email, password });
        return response.data;
    }
};
