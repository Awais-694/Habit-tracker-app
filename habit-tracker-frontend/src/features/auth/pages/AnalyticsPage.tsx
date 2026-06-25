import React, { useEffect, useState } from 'react';
import { Flame, Percent, Calendar, BarChart3, Award, TrendingUp } from 'lucide-react';
import { habitService } from '../../../services/habitService';
import type { IHabit } from '../../../types';

export const AnalyticsPage: React.FC = () => {
    const [habits, setHabits] = useState<IHabit[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);



    const loadHabits = async () => {
        try {
            setLoading(true);
            const data = await habitService.fetchMyHabits();
            setHabits(data.habits);
        } catch {
            setError("Failed to load analytics stream.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        void loadHabits();
    }, []);

    const formatDate = (date: Date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };

    // Calculate last 7 days ending today
    const getLast7Days = () => {
        const days = [];
        const baseDate = new Date();
        for (let i = 6; i >= 0; i--) {
            const d = new Date(baseDate);
            d.setDate(baseDate.getDate() - i);
            days.push({
                dateString: formatDate(d),
                dayName: d.toLocaleDateString('en-US', { weekday: 'short' }), // "Mon", "Tue"
                dayNum: d.getDate()
            });
        }
        return days;
    };

    const last7Days = getLast7Days();

    // Calculate single habit stats
    const getHabitStats = (completedDates: string[]) => {
        const completedSet = new Set(completedDates);
        const today = new Date();
        
        let currentStreak = 0;
        const checkDate = new Date(today);
        
        const todayFormatted = formatDate(today);
        const yesterday = new Date(today);
        yesterday.setDate(today.getDate() - 1);
        const yesterdayFormatted = formatDate(yesterday);

        if (completedSet.has(todayFormatted)) {
            while (completedSet.has(formatDate(checkDate))) {
                currentStreak++;
                checkDate.setDate(checkDate.getDate() - 1);
            }
        } else if (completedSet.has(yesterdayFormatted)) {
            checkDate.setDate(checkDate.getDate() - 1);
            while (completedSet.has(formatDate(checkDate))) {
                currentStreak++;
                checkDate.setDate(checkDate.getDate() - 1);
            }
        }

        // Consistency calculation (last 7 days completed rate)
        let completedInLast7 = 0;
        for (let i = 0; i < 7; i++) {
            const d = new Date(today);
            d.setDate(today.getDate() - i);
            if (completedSet.has(formatDate(d))) {
                completedInLast7++;
            }
        }
        const consistency = Math.round((completedInLast7 / 7) * 100);

        return { currentStreak, consistency };
    };

    // Global Metrics calculations
    const totalHabits = habits.length;
    const statsList = habits.map(h => getHabitStats(h.completedDates));
    const avgConsistency = totalHabits > 0 
        ? Math.round(statsList.reduce((acc, curr) => acc + curr.consistency, 0) / totalHabits) 
        : 0;
    const totalStreaks = statsList.reduce((acc, curr) => acc + curr.currentStreak, 0);

    // Chart Data computations
    const dailyPerformance = last7Days.map(day => {
        const completedCount = habits.filter(h => h.completedDates.includes(day.dateString)).length;
        return {
            dayName: day.dayName,
            dateString: day.dateString,
            count: completedCount,
            percent: totalHabits > 0 ? Math.round((completedCount / totalHabits) * 100) : 0
        };
    });

    return (
        <div className="space-y-8 py-4">
            {/* TOP HEADER */}
            <div className="bg-[#111622] p-6 rounded-3xl border border-[#1E293B] shadow-lg flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-black text-white tracking-tight">Performance Analytics</h1>
                    <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mt-1 flex items-center gap-1.5">
                        <Calendar size={14} className="text-[#4ADE80]" /> Analytics Scope: Weekly Insights
                    </p>
                </div>
            </div>

            {loading ? (
                <div className="text-center py-16 text-sm font-bold text-gray-500">Syncing analytics records...</div>
            ) : error ? (
                <div className="text-center py-16 text-sm text-red-400 bg-red-950/20 rounded-3xl border border-red-900/50">{error}</div>
            ) : habits.length === 0 ? (
                <div className="bg-[#111622] p-16 text-center rounded-3xl border border-dashed border-[#1E293B] shadow-inner">
                    <p className="text-sm text-gray-400 font-semibold">No habit analytics data available.</p>
                </div>
            ) : (
                <div className="space-y-8">
                    {/* STATS OVERVIEW CARDS */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                        <div className="bg-[#111622] p-6 rounded-3xl border border-[#1E293B] shadow-sm">
                            <span className="block text-[9px] font-black text-gray-400 uppercase tracking-widest">Monitored Habits</span>
                            <span className="text-xl font-black text-white mt-1 block">{totalHabits}</span>
                        </div>
                        <div className="bg-[#111622] p-6 rounded-3xl border border-[#1E293B] shadow-sm">
                            <span className="block text-[9px] font-black text-gray-400 uppercase tracking-widest">Active Streaks</span>
                            <span className="text-xl font-black text-white mt-1 block">{totalStreaks} Days</span>
                        </div>
                        <div className="bg-[#111622] p-6 rounded-3xl border border-[#1E293B] shadow-sm">
                            <span className="block text-[9px] font-black text-gray-400 uppercase tracking-widest">Consistency Rating</span>
                            <span className="text-xl font-black text-white mt-1 block">{avgConsistency}%</span>
                        </div>
                    </div>
                    {/* SVG GRAPH 1: BAR CHART */}
                    <div className="bg-[#111622] p-6 rounded-3xl border border-[#1E293B] shadow-lg">
                        <h3 className="text-sm font-black text-white uppercase tracking-wider mb-6 flex items-center gap-2">
                            <BarChart3 size={16} className="text-[#4ADE80]" /> Weekly Activity Performance
                        </h3>
                        <div className="h-64 w-full flex items-end justify-between gap-2 px-4 pb-2 border-b border-[#1E293B]">
                            {dailyPerformance.map((day, idx) => {
                                const maxCount = habits.length;
                                const heightPercent = maxCount > 0 ? (day.count / maxCount) * 100 : 0;
                                return (
                                    <div key={idx} className="flex flex-col items-center flex-1 group">
                                        <span className="opacity-0 group-hover:opacity-100 bg-[#0B0E14] text-[#4ADE80] text-[9px] font-bold py-1 px-2 rounded-lg border border-[#4ADE80]/30 transition-all duration-200 mb-1">
                                            {day.count} Completed
                                        </span>
                                        <div 
                                            style={{ height: `${Math.max(8, heightPercent * 1.8)}px` }}
                                            className={`w-full max-w-[40px] rounded-t-xl transition-all duration-500 ${
                                                day.count > 0 
                                                    ? 'bg-gradient-to-t from-[#22C55E] to-[#4ADE80] shadow-lg shadow-emerald-950/20 group-hover:brightness-110' 
                                                    : 'bg-[#1E293B]'
                                            }`}
                                        />
                                        <span className="text-[10px] font-bold text-gray-500 mt-2 uppercase">{day.dayName}</span>
                                        <span className="text-[9px] font-bold text-gray-600">{day.dateString.slice(8)}</span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* SVG GRAPH 2: TREND LINE GRAPH */}
                    <div className="bg-[#111622] p-6 rounded-3xl border border-[#1E293B] shadow-lg">
                        <h3 className="text-sm font-black text-white uppercase tracking-wider mb-6 flex items-center gap-2">
                            <TrendingUp size={16} className="text-[#4ADE80]" /> Completion Trend Rate
                        </h3>
                        <div className="relative h-64 w-full bg-[#0B0E14] rounded-2xl border border-[#1E293B] p-4 flex items-center justify-center">
                            <svg className="w-full h-full" viewBox="0 0 700 220" preserveAspectRatio="none">
                                <defs>
                                    <linearGradient id="areaGradPage" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stopColor="#4ADE80" stopOpacity="0.25" />
                                        <stop offset="100%" stopColor="#4ADE80" stopOpacity="0.0" />
                                    </linearGradient>
                                </defs>
                                
                                <line x1="0" y1="55" x2="700" y2="55" stroke="#1E293B" strokeDasharray="4,4" />
                                <line x1="0" y1="110" x2="700" y2="110" stroke="#1E293B" strokeDasharray="4,4" />
                                <line x1="0" y1="165" x2="700" y2="165" stroke="#1E293B" strokeDasharray="4,4" />

                                {(() => {
                                    const points = dailyPerformance.map((day, idx) => {
                                        const x = 50 + idx * 100;
                                        const y = 180 - (day.percent / 100) * 150;
                                        return { x, y, percent: day.percent };
                                    });

                                    const linePath = points.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
                                    const areaPath = `${linePath} L ${points[points.length - 1].x} 180 L ${points[0].x} 180 Z`;

                                    return (
                                        <>
                                            <path d={areaPath} fill="url(#areaGradPage)" />
                                            <path d={linePath} fill="none" stroke="#4ADE80" strokeWidth="4" strokeLinecap="round" className="drop-shadow-[0_0_8px_rgba(74,222,128,0.4)]" />
                                            
                                            {points.map((p, idx) => (
                                                <g key={idx}>
                                                    <circle cx={p.x} cy={p.y} r="6" fill="#0B0E14" stroke="#4ADE80" strokeWidth="3" />
                                                    <text x={p.x} y={p.y - 12} textAnchor="middle" fill="#4ADE80" fontSize="10" fontWeight="bold">
                                                        {p.percent}%
                                                    </text>
                                                </g>
                                            ))}
                                        </>
                                    );
                                })()}
                            </svg>
                        </div>
                        <div className="flex justify-between text-gray-500 text-[10px] font-bold px-8 mt-3 uppercase tracking-wider">
                            {dailyPerformance.map((day, idx) => (
                                <span key={idx}>{day.dayName}</span>
                            ))}
                        </div>
                    </div>

                    {/* INDIVIDUAL HABIT ANALYTICS LIST */}
                    <div className="bg-[#111622] p-6 rounded-3xl border border-[#1E293B] shadow-lg">
                        <h3 className="text-sm font-black text-white uppercase tracking-wider mb-6 flex items-center gap-2">
                            <Award size={16} className="text-[#4ADE80]" /> Habits Performance Metrics
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {habits.map((habit) => {
                                const { currentStreak, consistency } = getHabitStats(habit.completedDates);
                                return (
                                    <div key={habit._id} className="bg-[#0B0E14] border border-[#1E293B] p-5 rounded-2xl flex flex-col justify-between hover:border-[#4ADE80]/30 transition-all">
                                        <div className="flex justify-between items-start">
                                            <h4 className="font-extrabold text-sm text-white">{habit.name}</h4>
                                            <span className="text-[9px] font-black uppercase text-[#4ADE80] tracking-wider px-2 py-0.5 bg-[#4ADE80]/10 rounded-lg">{habit.frequency}</span>
                                        </div>
                                        <div className="flex justify-between items-center mt-6">
                                            <div className="flex items-center gap-1.5">
                                                <Flame size={16} className="text-orange-500 fill-orange-500/20" />
                                                <span className="text-xs text-gray-400 font-bold">Streak: <span className="text-white font-extrabold">{currentStreak} Days</span></span>
                                            </div>
                                            <div className="flex items-center gap-1.5">
                                                <Percent size={14} className="text-emerald-500" />
                                                <span className="text-xs text-gray-400 font-bold">Consistency: <span className="text-[#4ADE80] font-extrabold">{consistency}%</span></span>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
