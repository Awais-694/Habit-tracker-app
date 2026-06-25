import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Provider } from 'react-redux';
import { store } from './store';
import { LoginPage } from './features/auth/pages/LoginPage';
import { RegisterPage } from './features/auth/pages/RegisterPage';
import { DashboardPage } from './features/auth/pages/DashboardPage';
import { AddHabitPage } from './features/auth/pages/dashboard/pages/AddHabitPage';
import { ProtectedRoute } from './layouts/ProtectedRoute';
import { AppLayout } from './layouts/AppLayout';

export const App: React.FC = () => {
    return (
        // ⚡ REDUX CENTRAL PROVIDER WRAPPING
        <Provider store={store}>
            <BrowserRouter>
                <Routes>
                    {/* 🔓 PUBLIC ONBOARDING GATES */}
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />

                    {/* 🔒 PROTECTED DISPATCH PIPELINE */}
                    <Route element={<ProtectedRoute />}>
                        <Route path="/dashboard" element={
                            <AppLayout>
                                <DashboardPage />
                            </AppLayout>
                        } />
                        <Route path="/add-habit" element={
                            <AppLayout>
                                <AddHabitPage />
                            </AppLayout>
                        } />
                    </Route>

                    {/* 🔄 AUTOMATIC ROUTE REDIRECTION SAFESTRAP */}
                    <Route path="*" element={<Navigate to="/dashboard" replace />} />
                </Routes>
            </BrowserRouter>
        </Provider>
    );
};

export default App;
