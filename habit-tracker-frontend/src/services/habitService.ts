import API from './api';
import type { HabitFrequency, HabitIcon, IHabit } from '../types';

interface IHabitListResponse {
    success: boolean;
    count: number;
    habits: IHabit[];
}

interface IHabitResponse {
    success: boolean;
    message: string;
    habit: IHabit;
}

interface IToggleResponse {
    success: boolean;
    message: string;
    completedDates: string[];
}

interface IMessageResponse {
    success: boolean;
    message: string;
}

interface ICreateHabitPayload {
    name: string;
    icon?: HabitIcon;
    frequency: HabitFrequency;
    targetValue?: number;
    unit?: string;
}

export const habitService = {
    fetchMyHabits: async (): Promise<IHabitListResponse> => {
        const response = await API.get<IHabitListResponse>('/habits');
        return response.data;
    },

    addHabit: async (payload: ICreateHabitPayload): Promise<IHabitResponse> => {
        const response = await API.post<IHabitResponse>('/habits', payload);
        return response.data;
    },

    toggleDate: async (habitId: string, dateStr: string): Promise<IToggleResponse> => {
        const response = await API.patch<IToggleResponse>(`/habits/${habitId}/toggle`, { dateStr });
        return response.data;
    },

    removeHabit: async (habitId: string): Promise<IMessageResponse> => {
        const response = await API.delete<IMessageResponse>(`/habits/${habitId}`);
        return response.data;
    }
};
