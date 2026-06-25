import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Sparkles, Target } from 'lucide-react';
import { habitService } from '../../../../../services/habitService';
import { HabitFrequency } from '../../../../../types';

export const AddHabitPage: React.FC = () => {
    const navigate = useNavigate();
    
    // 🎨 INPUT CONTROL STATES WITH EXPLICIT TYPES
    const [name, setName] = useState<string>('');
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError(null);
        setLoading(true);

        try {
            if (!name.trim()) {
                throw new Error("Awais bhai, please enter a goal title!");
            }

            // Direct payload submission to Backend Service Layer
            await habitService.addHabit({
                name: name.trim(),
                frequency: HabitFrequency.Daily // default to Daily for basic monthly tracing
            });

            // Navigate back to dashboard
            navigate('/dashboard');
        } catch (err: unknown) {
            if (err instanceof Error) {
                setError(err.message);
            } else {
                setError("An error occurred during creation.");
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-md mx-auto space-y-8 py-8 px-4">
            {/* TOP NAVIGATION BACK LINK BAR */}
            <div className="flex items-center gap-4">
                <button 
                    onClick={() => navigate('/dashboard')} 
                    className="p-3 rounded-2xl bg-[#111622] border border-[#1E293B] hover:bg-[#182030] text-gray-400 hover:text-[#4ADE80] hover:border-[#4ADE80]/30 shadow-lg hover:shadow-[#4ADE80]/5 hover:scale-105 transition-all duration-200"
                >
                    <ArrowLeft size={18} />
                </button>
                <div>
                    <h1 className="text-xl font-black text-white tracking-tight">Create New Habit</h1>
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mt-0.5">Define your 30-day goal</p>
                </div>
            </div>

            {error && (
                <div className="bg-red-950/30 text-red-400 p-4 rounded-2xl text-xs font-semibold border border-red-900/50 shadow-sm animate-pulse">
                    ⚠️ {error}
                </div>
            )}

            {/* MAIN FORM CONFIGURATOR */}
            <form onSubmit={handleSubmit} className="bg-[#111622] p-8 rounded-3xl border border-[#1E293B] space-y-6 shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-[#4ADE80]/5 to-transparent rounded-full pointer-events-none opacity-40" />
                
                {/* 1. HABIT NAME INPUT */}
                <div className="space-y-2">
                    <label className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-widest">
                        <Target size={14} className="text-[#4ADE80]" />
                        Goal Title
                    </label>
                    <input 
                        type="text" 
                        value={name} 
                        onChange={(e) => setName(e.target.value)} 
                        className="w-full px-4 py-3 rounded-xl bg-[#0B0E14] border border-[#1E293B] text-sm focus:outline-none focus:border-[#4ADE80] focus:ring-1 focus:ring-[#4ADE80]/20 transition-all text-white font-bold placeholder-gray-400 shadow-inner" 
                        placeholder="e.g., Read Quran, Workout..." 
                    />
                </div>

                {/* SUBMISSION ACTION SUBSTRATE */}
                <div className="flex justify-center pt-2">
                    <button 
                        type="submit" 
                        disabled={loading} 
                        className="bg-gradient-to-r from-[#22C55E] to-[#4ADE80] text-[#0B0E14] py-3.5 px-6 rounded-xl font-black text-xs uppercase tracking-widest shadow-md shadow-emerald-500/10 hover:brightness-110 hover:shadow-[0_0_15px_rgba(74,222,128,0.3)] transition-all duration-200 disabled:opacity-50 flex items-center justify-center gap-2 transform active:scale-[0.98] w-48"
                    >
                        <Sparkles size={14} className="stroke-[3]" />
                        {loading ? "Saving..." : "Start Tracking"}
                    </button>
                </div>
            </form>
        </div>
    );
};
