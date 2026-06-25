import { configureStore } from '@reduxjs/toolkit';
import authReducer from './authSlice';

// 🎨 Register and combine all slice modules
export const store = configureStore({
    reducer: {
        auth: authReducer,
    },
});

// 🧠 TS Core Concepts Type Extraction:
// Dynamically capturing strict definitions directly from the store schema configurations
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;