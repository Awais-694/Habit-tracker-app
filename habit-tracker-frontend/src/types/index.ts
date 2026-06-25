export const HabitIcon = {
    Water: 'WATER',
    Reading: 'READING',
    Workout: 'WORKOUT',
    Nutrition: 'NUTRITION',
    Sleep: 'SLEEP',
    Meditation: 'MEDITATION',
    Health: 'HEALTH',
    Coffee: 'COFFEE',
    Eating: 'EATING',
    Music: 'MUSIC',
    Gaming: 'GAMING',
    Cooking: 'COOKING'
} as const;

export type HabitIcon = (typeof HabitIcon)[keyof typeof HabitIcon];

export const HabitFrequency = {
    Daily: 'DAILY',
    Weekly: 'WEEKLY',
    Monthly: 'MONTHLY'
} as const;

export type HabitFrequency = (typeof HabitFrequency)[keyof typeof HabitFrequency];

export interface IHabit {
    _id: string;
    userId: string;
    name: string;
    icon?: HabitIcon;
    frequency: HabitFrequency;
    targetValue?: number;
    unit?: string;
    completedDates: string[];
    createdAt: string;
    updatedAt: string;
}

export interface IUser {
    id: string;
    username: string;
    email: string;
}
