import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Flame, Plus, Trash2, Calendar, CheckSquare, X, Check, RefreshCw, History } from 'lucide-react';
import { habitService } from '../../../services/habitService';
import { HabitFrequency } from '../../../types';
import type { IHabit } from '../../../types';

const CONFETTI_DATA = [
    { left: '5%', delay: '0.1s', scale: 0.7 },
    { left: '15%', delay: '0.9s', scale: 1.1 },
    { left: '25%', delay: '0.3s', scale: 0.6 },
    { left: '35%', delay: '1.2s', scale: 1.3 },
    { left: '45%', delay: '0.5s', scale: 0.8 },
    { left: '55%', delay: '1.5s', scale: 1.4 },
    { left: '65%', delay: '0.2s', scale: 0.9 },
    { left: '75%', delay: '1.0s', scale: 1.2 },
    { left: '85%', delay: '0.4s', scale: 0.7 },
    { left: '95%', delay: '1.7s', scale: 1.3 },
    { left: '10%', delay: '1.4s', scale: 0.9 },
    { left: '20%', delay: '0.6s', scale: 1.2 },
    { left: '30%', delay: '1.1s', scale: 0.8 },
    { left: '40%', delay: '0.2s', scale: 1.0 },
    { left: '50%', delay: '0.8s', scale: 0.7 },
    { left: '60%', delay: '1.3s', scale: 1.1 },
    { left: '70%', delay: '0.5s', scale: 0.6 },
    { left: '80%', delay: '1.6s', scale: 1.4 },
    { left: '90%', delay: '0.1s', scale: 0.9 },
    { left: '98%', delay: '1.9s', scale: 1.2 }
];

export const DashboardPage: React.FC = () => {
    const navigate = useNavigate();
    const [habits, setHabits] = useState<IHabit[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [populating, setPopulating] = useState<boolean>(false);

    // 🎉 Celebration Modal State
    const [showCelebration, setShowCelebration] = useState<boolean>(false);
    const [celebrationHabit, setCelebrationHabit] = useState<string>('');
    const [celebrationStreak, setCelebrationStreak] = useState<number>(0);

    // 📅 Live local date anchors
    const today = new Date();
    const currentYear = today.getFullYear();

    const getLocalDateString = (d: Date) => {
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const dayVal = String(d.getDate()).padStart(2, '0');
        return `${y}-${m}-${dayVal}`;
    };

    const todayFormatted = getLocalDateString(today);

    const monthName = today.toLocaleString('en-US', { month: 'long' });

    // Load habits on mount
    const loadHabits = async () => {
        try {
            setLoading(true);
            const data = await habitService.fetchMyHabits();
            setHabits(data.habits);
        } catch {
            setError("Failed to load habits stream.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        void loadHabits();
    }, []);

    // 📅 Calculate single habit stats
    const getHabitStats = (completedDates: string[]) => {
        const completedSet = new Set(completedDates);
        
        let currentStreak = 0;
        const checkDate = new Date(today);
        
        const yesterday = new Date(today);
        yesterday.setDate(today.getDate() - 1);
        const yesterdayFormatted = getLocalDateString(yesterday);

        if (completedSet.has(todayFormatted)) {
            while (completedSet.has(getLocalDateString(checkDate))) {
                currentStreak++;
                checkDate.setDate(checkDate.getDate() - 1);
            }
        } else if (completedSet.has(yesterdayFormatted)) {
            checkDate.setDate(checkDate.getDate() - 1);
            while (completedSet.has(getLocalDateString(checkDate))) {
                currentStreak++;
                checkDate.setDate(checkDate.getDate() - 1);
            }
        }

        // Longest streak calculation
        let longestStreak = 0;
        let tempStreak = 0;
        const ascSorted = [...completedDates].sort();
        if (ascSorted.length > 0) {
            let prevDate: Date | null = null;
            for (const dateStr of ascSorted) {
                const currentDate = new Date(dateStr);
                if (prevDate === null) {
                    tempStreak = 1;
                } else {
                    const diffTime = Math.abs(currentDate.getTime() - prevDate.getTime());
                    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                    if (diffDays === 1) {
                        tempStreak++;
                    } else if (diffDays > 1) {
                        if (tempStreak > longestStreak) longestStreak = tempStreak;
                        tempStreak = 1;
                    }
                }
                prevDate = currentDate;
            }
            if (tempStreak > longestStreak) longestStreak = tempStreak;
        }

        // Monthly count completed (up to last 30 days)
        let completedInMonth = 0;
        for (let i = 0; i < 30; i++) {
            const check = new Date(today);
            check.setDate(today.getDate() - i);
            if (completedSet.has(getLocalDateString(check))) {
                completedInMonth++;
            }
        }
        const monthlyPercentage = Math.round((completedInMonth / 30) * 100);

        return { currentStreak, longestStreak, completedInMonth, monthlyPercentage };
    };

    // Toggle complete/incomplete for a date
    const handleToggleDate = async (habitId: string, dateStr: string, habitName: string) => {
        try {
            const data = await habitService.toggleDate(habitId, dateStr);
            const newCompletedDates = data.completedDates;
            const { currentStreak } = getHabitStats(newCompletedDates);

            // If streak reaches exactly 7 days, trigger celebration!
            if (currentStreak === 7) {
                setCelebrationHabit(habitName);
                setCelebrationStreak(currentStreak);
                setShowCelebration(true);
            }

            setHabits(prev => prev.map(h => 
                h._id === habitId ? { ...h, completedDates: newCompletedDates } : h
            ));
        } catch {
            console.error("Error toggling completion status");
        }
    };

    // Delete Habit Handler
    const handleDelete = async (habitId: string) => {
        try {
            await habitService.removeHabit(habitId);
            setHabits(prev => prev.filter(h => h._id !== habitId));
        } catch {
            console.error("Error removing habit");
        }
    };

    // ⚡ Pre-populate 10 Core Daily Habits
    const handlePopulateCoreHabits = async () => {
        setPopulating(true);
        const coreHabitsList = [
            { name: "Drink 8 glasses of pure water", frequency: HabitFrequency.Daily },
            { name: "Read a book for 20 minutes", frequency: HabitFrequency.Daily },
            { name: "Exercise / Workout for 30 min", frequency: HabitFrequency.Daily },
            { name: "Mindfulness & Meditation", frequency: HabitFrequency.Daily },
            { name: "Sleep 8 hours at night", frequency: HabitFrequency.Daily },
            { name: "Healthy nutrition & green diet", frequency: HabitFrequency.Daily },
            { name: "Plan tomorrow's work schedule", frequency: HabitFrequency.Daily },
            { name: "Walk 10,000 steps outdoors", frequency: HabitFrequency.Daily },
            { name: "Limit screen time / social media", frequency: HabitFrequency.Daily },
            { name: "Learn a new skill/topic daily", frequency: HabitFrequency.Daily }
        ];

        try {
            for (const habitItem of coreHabitsList) {
                await habitService.addHabit(habitItem);
            }
            await loadHabits();
        } catch (err) {
            console.error("Failed to populate core habits", err);
        } finally {
            setPopulating(false);
        }
    };

    // 📅 Helper to get 30 relative days starting from habit creation date
    const getHabitTimeline = (createdAtStr?: Date | string) => {
        const startDate = createdAtStr ? new Date(createdAtStr) : new Date(today);
        startDate.setHours(0, 0, 0, 0);

        const timeline = [];
        for (let i = 0; i < 30; i++) {
            const d = new Date(startDate);
            d.setDate(startDate.getDate() + i);
            const dateString = getLocalDateString(d);
            timeline.push({
                dayIndex: i + 1,
                dateString,
                dayNarrow: d.toLocaleDateString('en-US', { weekday: 'narrow' }),
                dayNum: d.getDate(),
                isToday: dateString === todayFormatted
            });
        }
        return timeline;
    };

    const activeHabits = habits.filter(habit => {
        if (!habit.createdAt) return true;
        const start = new Date(habit.createdAt);
        start.setHours(0, 0, 0, 0);
        const todayMidnight = new Date(today);
        todayMidnight.setHours(0, 0, 0, 0);
        const elapsed = todayMidnight.getTime() - start.getTime();
        const thirtyDaysMs = 30 * 24 * 60 * 60 * 1000;
        return elapsed < thirtyDaysMs;
    });

    const expiredHabits = habits.filter(habit => {
        if (!habit.createdAt) return false;
        const start = new Date(habit.createdAt);
        start.setHours(0, 0, 0, 0);
        const todayMidnight = new Date(today);
        todayMidnight.setHours(0, 0, 0, 0);
        const elapsed = todayMidnight.getTime() - start.getTime();
        const thirtyDaysMs = 30 * 24 * 60 * 60 * 1000;
        return elapsed >= thirtyDaysMs;
    });

    const getTrackingPeriodStr = (createdAtStr: string) => {
        const start = new Date(createdAtStr);
        const end = new Date(start.getTime() + 30 * 24 * 60 * 60 * 1000);
        const opt: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric', year: 'numeric' };
        return `${start.toLocaleDateString('en-US', opt)} - ${end.toLocaleDateString('en-US', opt)}`;
    };

    return (
        <div className="space-y-8 relative">
            
            {/* 🎉 CELEBRATION MODAL */}
            {showCelebration && (
                <div className="fixed inset-0 bg-[#0B0E14]/80 backdrop-blur-md flex items-center justify-center z-50 animate-fade-in">
                    {CONFETTI_DATA.map((c, i) => (
                        <div 
                            key={i} 
                            className="confetti" 
                            style={{
                                left: c.left,
                                top: `-10px`,
                                animationDelay: c.delay,
                                backgroundColor: i % 2 === 0 ? '#4ADE80' : '#34D399',
                                transform: `scale(${c.scale})`
                            }}
                        />
                    ))}
                    <div className="bg-[#111622] border border-[#4ADE80]/30 p-8 rounded-3xl max-w-md w-full mx-4 text-center shadow-2xl relative animate-modal-pop">
                        <button 
                            onClick={() => setShowCelebration(false)} 
                            className="absolute top-4 right-4 text-gray-400 hover:text-white transition-all"
                        >
                            <X size={20} />
                        </button>
                        <div className="w-20 h-20 bg-[#4ADE80]/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-[#4ADE80]/20">
                            <Flame size={44} className="text-[#4ADE80] fill-[#4ADE80]/30 animate-bounce" />
                        </div>
                        <h2 className="text-2xl font-black text-white tracking-tight">Mubarak Ho, Awais Bhai! 🎉</h2>
                        <p className="text-sm text-gray-400 mt-2">
                            Aapne habit <span className="text-[#4ADE80] font-extrabold">"{celebrationHabit}"</span> ko lagataar <span className="text-[#4ADE80] font-extrabold">{celebrationStreak} din</span> tak poora kiya hai!
                        </p>
                        <button 
                            onClick={() => setShowCelebration(false)} 
                            className="mt-6 w-full bg-[#4ADE80] text-[#0B0E14] py-3.5 rounded-2xl font-black text-xs uppercase tracking-wider hover:bg-[#34D399] transition-all"
                        >
                            Shukriya! Let's Continue
                        </button>
                    </div>
                </div>
            )}

            {/* TOP HEADER */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-[#111622] p-6 rounded-3xl border border-[#1E293B] shadow-lg gap-4">
                <div>
                    <h1 className="text-3xl font-black text-white tracking-tight">Awais's Habit Matrix 🗓️</h1>
                    <p className="text-xs text-gray-400 font-bold mt-1 uppercase tracking-wider flex items-center gap-1.5">
                        <Calendar size={14} className="text-[#4ADE80]" /> Active Month: {monthName} {currentYear}
                    </p>
                </div>
                <button 
                    onClick={() => navigate('/add-habit')} 
                    className="bg-gradient-to-r from-[#22C55E] to-[#4ADE80] text-[#0B0E14] px-6 py-3 rounded-2xl text-xs font-black uppercase tracking-wider flex items-center gap-1.5 shadow-lg shadow-emerald-950/20 transition-all duration-200 hover:-translate-y-0.5"
                >
                    <Plus size={16} /> Add Habit
                </button>
            </div>

            {loading ? (
                <div className="text-center py-16 text-sm font-bold text-gray-500">Syncing habits logs...</div>
            ) : error ? (
                <div className="text-center py-16 text-sm text-red-400 bg-red-950/20 rounded-3xl border border-red-900/50">{error}</div>
            ) : habits.length === 0 ? (
                <div className="bg-[#111622] p-16 text-center rounded-3xl border border-dashed border-[#1E293B] shadow-inner space-y-6">
                    <div className="text-4xl">🎯</div>
                    <div className="space-y-2">
                        <p className="text-sm text-gray-400 font-semibold">No tracker cards found on your schedule.</p>
                        <p className="text-xs text-gray-500 max-w-md mx-auto">Add new habits or click the button below to start with the 10 Core Daily Habits!</p>
                    </div>
                    <button 
                        disabled={populating}
                        onClick={handlePopulateCoreHabits} 
                        className="bg-[#4ADE80] hover:bg-[#34D399] text-[#0B0E14] px-6 py-3 rounded-2xl text-xs font-black uppercase tracking-wider transition-all flex items-center gap-2 disabled:opacity-50 mx-auto"
                    >
                        <RefreshCw size={14} className={populating ? 'animate-spin' : ''} />
                        {populating ? 'Loading core habits...' : 'Add 10 Core Daily Habits'}
                    </button>
                </div>
            ) : (
                <div className="space-y-8">
                    
                    {/* ================= MONTHLY MATRIX (1 to 30 Days) ================= */}
                    <div className="bg-[#111622] p-6 rounded-3xl border border-[#1E293B] shadow-lg space-y-6">
                        <div className="flex justify-between items-center">
                            <h2 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
                                <CheckSquare size={16} className="text-[#4ADE80]" /> Habit Progress Matrix
                            </h2>
                            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Togglable Only on Today</span>
                        </div>

                        <div className="overflow-x-auto pb-4 scrollbar-thin">
                            <table className="w-full border-collapse min-w-[1100px]">
                                <thead>
                                    <tr className="border-b border-[#1E293B]/40">
                                        <th className="sticky left-0 bg-[#111622] z-20 text-left text-[9px] font-bold text-gray-500 uppercase py-2 pr-4 min-w-[200px] border-r border-[#1E293B]/40 shadow-[4px_0_8px_-4px_rgba(0,0,0,0.5)]">
                                            Habit Name (30-Day Timeline)
                                        </th>
                                        {Array.from({ length: 30 }, (_, i) => (
                                            <th 
                                                key={i} 
                                                className="text-center py-2 px-1 border-r border-[#1E293B]/20 last:border-r-0"
                                            >
                                                <div className="flex flex-col items-center min-w-[32px]">
                                                    <span className="text-[8px] font-bold text-gray-500 uppercase">Day</span>
                                                    <span className="text-[10px] font-black mt-0.5 text-gray-400">
                                                        {i + 1}
                                                    </span>
                                                </div>
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {activeHabits.length === 0 ? (
                                        <tr>
                                            <td colSpan={31} className="py-8 text-center text-xs text-gray-500 font-semibold">
                                                No active habits for this month. Click "Add Habit" to start tracing a new goal!
                                            </td>
                                        </tr>
                                    ) : (
                                        activeHabits.map(habit => (
                                            <tr key={habit._id} className="border-b border-[#1E293B]/10 hover:bg-[#182030]/25 transition-all group">
                                                {/* Sticky habit name on left with delete button */}
                                                <td className="sticky left-0 bg-[#111622] group-hover:bg-[#151c2b] z-20 py-3 text-[11px] font-extrabold text-white pr-4 border-r border-[#1E293B]/40 shadow-[4px_0_8px_-4px_rgba(0,0,0,0.5)] transition-all min-w-[200px]">
                                                    <div className="flex items-center justify-between gap-2">
                                                        <span className="truncate max-w-[140px]" title={habit.name}>{habit.name}</span>
                                                        <button 
                                                            onClick={() => handleDelete(habit._id)}
                                                            className="text-gray-500 hover:text-red-400 p-1.5 rounded-xl hover:bg-red-950/20 transition-all flex-shrink-0"
                                                            title="Delete Habit"
                                                        >
                                                            <Trash2 size={12} />
                                                        </button>
                                                    </div>
                                                </td>
                                                {getHabitTimeline(habit.createdAt).map(day => {
                                                    const isDone = habit.completedDates.includes(day.dateString);
                                                    return (
                                                        <td 
                                                            key={day.dayIndex} 
                                                            className={`py-3 text-center border-r border-[#1E293B]/10 last:border-r-0 ${day.isToday ? 'bg-[#4ADE80]/5' : ''}`}
                                                        >
                                                            <div className="flex flex-col items-center gap-1.5 justify-center">
                                                                <span className={`text-[8px] font-bold leading-none tracking-tight ${day.isToday ? 'text-[#4ADE80] scale-105 font-black' : 'text-gray-600'}`}>
                                                                    {day.dayNarrow} {day.dayNum}
                                                                </span>
                                                                {day.isToday ? (
                                                                    <button
                                                                        onClick={() => handleToggleDate(habit._id, day.dateString, habit.name)}
                                                                        className={`w-6 h-6 rounded-full flex items-center justify-center transition-all mx-auto ${
                                                                            isDone 
                                                                                ? 'bg-gradient-to-tr from-[#22C55E] to-[#4ADE80] text-[#0B0E14] scale-105 shadow shadow-emerald-500/10' 
                                                                                : 'border border-gray-700 hover:border-gray-500 bg-[#0B0E14] text-transparent'
                                                                        }`}
                                                                    >
                                                                        {isDone && <Check size={12} className="stroke-[3]" />}
                                                                    </button>
                                                                ) : (
                                                                    <div className="flex justify-center">
                                                                        <div className={`w-5 h-5 rounded-full flex items-center justify-center border transition-all ${
                                                                            isDone 
                                                                                ? 'border-[#4ADE80]/30 bg-[#4ADE80]/5 text-[#4ADE80]' 
                                                                                : 'border-gray-800 bg-[#0B0E14] text-transparent'
                                                                        }`}>
                                                                            {isDone && <Check size={10} className="stroke-[2.5]" />}
                                                                        </div>
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </td>
                                                    );
                                                })}
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* ================= COMPLETED ARCHIVE LOGS (30-Day Completed History) ================= */}
                    {expiredHabits.length > 0 && (
                        <div className="bg-[#111622] p-6 rounded-3xl border border-[#1E293B] shadow-lg space-y-6">
                            <div className="flex items-center gap-2">
                                <History size={16} className="text-[#4ADE80]" />
                                <h2 className="text-sm font-black text-white uppercase tracking-wider">
                                    30-Day Completed History / Archive Record
                                </h2>
                            </div>

                            <div className="overflow-x-auto pb-2 scrollbar-thin">
                                <table className="w-full min-w-[750px]">
                                    <thead>
                                        <tr className="border-b border-[#1E293B] text-left">
                                            <th className="pb-3 text-[10px] font-bold text-gray-500 uppercase tracking-wider">Habit Name</th>
                                            <th className="pb-3 text-[10px] font-bold text-gray-500 uppercase tracking-wider">Tracking Period</th>
                                            <th className="pb-3 text-[10px] font-bold text-gray-500 uppercase tracking-wider text-center w-24">Times Achieved</th>
                                            <th className="pb-3 text-[10px] font-bold text-gray-500 uppercase tracking-wider text-center w-20">Achieved %</th>
                                            <th className="pb-3 text-[10px] font-bold text-gray-500 uppercase tracking-wider">Status</th>
                                            <th className="pb-3 text-[10px] font-bold text-gray-500 uppercase tracking-wider text-center w-16">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-[#1E293B]/40">
                                        {expiredHabits.map(habit => {
                                            const completedCount = habit.completedDates.length;
                                            const percentage = Math.round((completedCount / 30) * 100);
                                            return (
                                                <tr key={habit._id} className="hover:bg-[#182030]/20 transition-colors">
                                                    <td className="py-4 text-xs font-bold text-white max-w-[200px] truncate">
                                                        {habit.name}
                                                    </td>
                                                    <td className="py-4 text-xs font-bold text-gray-400">
                                                        {getTrackingPeriodStr(habit.createdAt)}
                                                    </td>
                                                    <td className="py-4 text-xs font-bold text-white text-center">
                                                        {completedCount} / 30 days
                                                    </td>
                                                    <td className="py-4 text-xs font-black text-[#4ADE80] text-center">
                                                        {percentage}%
                                                    </td>
                                                    <td className="py-4 text-xs font-semibold">
                                                        <span className="inline-block px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-emerald-950/40 text-[#4ADE80] border border-emerald-900/50">
                                                            Archived
                                                        </span>
                                                    </td>
                                                    <td className="py-4 text-center">
                                                        <button 
                                                            onClick={() => handleDelete(habit._id)}
                                                            className="text-gray-500 hover:text-red-400 p-2 rounded-xl hover:bg-red-950/20 transition-all"
                                                        >
                                                            <Trash2 size={14} />
                                                        </button>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                </div>
            )}
        </div>
    );
};
