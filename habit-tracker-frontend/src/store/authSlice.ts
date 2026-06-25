import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

// 🎨 1. Define State Type Blueprint
interface AuthState {
    token: string | null;
    user: {
        id: string;
        username: string;
        email: string;
    } | null;
    isAuthenticated: boolean;
}

// 🎨 2. Grab initial state from LocalStorage if user reloads browser
const token = localStorage.getItem('token');
const userJson = localStorage.getItem('user');

const initialState: AuthState = {
    token: token,
    user: userJson ? JSON.parse(userJson) : null,
    isAuthenticated: !!token,
};

// 🎨 3. Create Slice Engine
const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        setCredentials: (
            state, 
            action: PayloadAction<{ token: string; user: AuthState['user'] }>
        ) => {
            state.token = action.payload.token;
            state.user = action.payload.user;
            state.isAuthenticated = true;

            // Session data stored cleanly
            localStorage.setItem('token', action.payload.token);
            localStorage.setItem('user', JSON.stringify(action.payload.user));
        },
        logout: (state) => {
            state.token = null;
            state.user = null;
            state.isAuthenticated = false;

            localStorage.removeItem('token');
            localStorage.removeItem('user');
        }
    }
});

export const { setCredentials, logout } = authSlice.actions;
export default authSlice.reducer;
