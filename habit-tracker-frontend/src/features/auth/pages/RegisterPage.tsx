import React, { useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import { CheckSquare } from 'lucide-react';
import { authService } from '../../../services/authService';

export const RegisterPage: React.FC = () => {
    const navigate = useNavigate();
    const [username, setUsername] = useState<string>('');
    const [email, setEmail] = useState<string>('');
    const [password, setPassword] = useState<string>('');
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState<boolean>(false);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError(null);
        setLoading(true);

        try {
            if (!username || !email || !password) {
                throw new Error("Awais bhai, please fill all fields!");
            }

            // Direct trigger to backend network abstraction service
            await authService.register(username, email, password);
            
            // On success, push user smoothly to login gate
            navigate('/login');
        } catch (err: unknown) {
            if (axios.isAxiosError<{ message?: string }>(err)) {
                setError(err.response?.data?.message ?? 'Unable to connect to the server.');
            } else if (err instanceof Error) {
                setError(err.message);
            } else {
                setError("An error occurred during sign up.");
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#0B0E14] text-[#E2E8F0] flex flex-col items-center justify-center p-4">
            {/* Logo header */}
            <div className="flex items-center gap-2 mb-8 px-2">
                <CheckSquare className="text-[#4ADE80] w-8 h-8 animate-pulse" />
                <span className="text-2xl font-black tracking-wider text-white">tick <span className="text-[#4ADE80] text-sm font-black uppercase">HABIT</span></span>
            </div>

            <div className="bg-[#111622] p-8 md:p-10 rounded-3xl border border-[#1E293B] shadow-2xl max-w-md w-full relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-[#4ADE80]/5 to-transparent rounded-full -mr-8 -mt-8 pointer-events-none opacity-40" />

                <div className="text-center mb-8">
                    <h2 className="text-2xl font-black text-white tracking-tight">Create Account</h2>
                    <p className="text-xs text-gray-400 mt-1 uppercase font-bold tracking-wider">Join tick habit tracking dashboard</p>
                </div>

                {error && (
                    <div className="bg-red-950/30 text-red-400 p-4 rounded-2xl text-xs font-semibold mb-6 border border-red-900/50 shadow-sm animate-pulse">
                        ⚠️ {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-2">
                        <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest">Username</label>
                        <input 
                            type="text" 
                            value={username} 
                            onChange={(e) => setUsername(e.target.value)} 
                            className="w-full px-5 py-4 rounded-2xl bg-[#0B0E14] border border-[#1E293B] text-sm focus:outline-none focus:border-[#4ADE80] focus:ring-1 focus:ring-[#4ADE80]/20 transition-all text-white font-bold placeholder-gray-600 shadow-inner" 
                            placeholder="e.g., muhammad_awais" 
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest">Email Address</label>
                        <input 
                            type="email" 
                            value={email} 
                            onChange={(e) => setEmail(e.target.value)} 
                            className="w-full px-5 py-4 rounded-2xl bg-[#0B0E14] border border-[#1E293B] text-sm focus:outline-none focus:border-[#4ADE80] focus:ring-1 focus:ring-[#4ADE80]/20 transition-all text-white font-bold placeholder-gray-600 shadow-inner" 
                            placeholder="name@example.com" 
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest">Password</label>
                        <input 
                            type="password" 
                            value={password} 
                            onChange={(e) => setPassword(e.target.value)} 
                            className="w-full px-5 py-4 rounded-2xl bg-[#0B0E14] border border-[#1E293B] text-sm focus:outline-none focus:border-[#4ADE80] focus:ring-1 focus:ring-[#4ADE80]/20 transition-all text-white font-bold placeholder-gray-600 shadow-inner" 
                            placeholder="••••••••" 
                        />
                    </div>

                    <div className="flex justify-center pt-2">
                        <button 
                            type="submit" 
                            disabled={loading} 
                            className="w-48 bg-gradient-to-r from-[#22C55E] to-[#4ADE80] text-[#0B0E14] py-3.5 rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg shadow-emerald-950/20 hover:brightness-110 hover:shadow-emerald-400/20 transition-all duration-200 disabled:opacity-50 transform active:scale-[0.99] hover:-translate-y-0.5"
                        >
                            {loading ? "Creating Account..." : "Sign Up"}
                        </button>
                    </div>
                </form>

                <p className="text-center text-xs text-gray-400 mt-8 font-bold uppercase tracking-wider">
                    Already have an account?{' '}
                    <Link to="/login" className="text-[#4ADE80] hover:underline font-black">Log In</Link>
                </p>
            </div>
        </div>
    );
};
