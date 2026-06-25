import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Home, LogOut, CheckSquare } from 'lucide-react';
import type { RootState } from '../store';
import { logout } from '../store/authSlice';

export const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const location = useLocation();
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { user } = useSelector((state: RootState) => state.auth);

    const handleLogout = () => {
        dispatch(logout());
        navigate('/login');
    };

    const isActive = (path: string) => location.pathname === path;

    return (
        <div className="min-h-screen bg-[#0B0E14] text-[#E2E8F0] flex flex-col md:flex-row">
            
            {/* 🖥️ DESKTOP SIDEBAR VIEW */}
            <aside className="hidden md:flex flex-col w-64 bg-[#111622] border-r border-[#1E293B] p-6 fixed h-full justify-between shadow-lg">
                <div>
                    {/* Logo/Branding Block */}
                    <div className="flex items-center gap-2 mb-8 px-2">
                        <CheckSquare className="text-[#4ADE80] w-6 h-6 animate-pulse" />
                        <span className="text-lg font-black tracking-wider text-white">tick <span className="text-[#4ADE80] text-xs">HABIT</span></span>
                    </div>

                    {/* User Profile Block */}
                    <div className="flex items-center gap-3 mb-8 bg-[#182030] p-4 rounded-2xl border border-[#243147]">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#22C55E] to-[#4ADE80] flex items-center justify-center text-[#0B0E14] font-black uppercase text-sm shadow-md">
                            {user?.username.charAt(0) || 'A'}
                        </div>
                        <div className="truncate">
                            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Active User</p>
                            <h4 className="font-extrabold text-xs text-white truncate max-w-[130px]">{user?.username}</h4>
                        </div>
                    </div>
 
                    <nav className="space-y-2">
                        <Link to="/dashboard" className={`flex items-center gap-3 px-4 py-3.5 rounded-2xl transition-all font-bold text-xs uppercase tracking-wider ${isActive('/dashboard') ? 'bg-[#4ADE80]/10 text-[#4ADE80] border-l-4 border-[#4ADE80]' : 'hover:bg-[#182030] text-gray-400 hover:text-white'}`}>
                            <Home size={16} /> Dashboard
                        </Link>
                    </nav>
                </div>

                <button onClick={handleLogout} className="flex items-center gap-3 px-4 py-3 rounded-2xl text-red-400 hover:bg-red-950/20 text-xs font-bold uppercase tracking-wider transition-all">
                    <LogOut size={16} /> Logout
                </button>
            </aside>

            {/* 📱 MOBILE TOP HEADER SCREEN TITLE BAR */}
            <header className="md:hidden bg-[#111622] px-6 py-4 flex justify-between items-center border-b border-[#1E293B] sticky top-0 z-40 shadow-md">
                <div className="flex items-center gap-2">
                    <CheckSquare className="text-[#4ADE80] w-5 h-5" />
                    <span className="font-black text-sm text-white tracking-wider">tick</span>
                </div>
                <div className="flex items-center gap-4">
                    <span className="font-bold text-xs text-gray-400 uppercase tracking-wider">{user?.username}</span>
                    <button onClick={handleLogout} className="text-red-400 p-1">
                        <LogOut size={18} />
                    </button>
                </div>
            </header>

            {/* 📦 CORE CONTENT DISPATCH CONTAINER LAYER */}
            <main className="flex-1 md:ml-64 p-4 md:p-8 pb-8 max-w-5xl mx-auto w-full">
                {children}
            </main>
        </div>
    );
};
