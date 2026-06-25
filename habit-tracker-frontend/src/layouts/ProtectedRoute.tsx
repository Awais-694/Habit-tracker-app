import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';
import type { RootState } from '../store';

export const ProtectedRoute: React.FC = () => {
    // Redux store se user ka active login status nikala
    const { isAuthenticated } = useSelector((state: RootState) => state.auth);

    // 🧠 TS Concept: Conditional Rendering based on state inference
    // Agar user logged in nahi hai, to use /login page par bhej do
    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    // Agar authenticated hai, to child routes (Dashboard/Analytics) ko screen par load hone do
    return <Outlet />;
};
