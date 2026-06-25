import { Schema, model, Document, Types } from 'mongoose';

// 🎨 1. ENUMS (Fixed UI Layout Control Tokens)
// UI design mockup (Screen 3) ke saare custom icons ko humne enum mein specify kar diya
export enum HabitIcon {
    Water = "WATER",
    Reading = "READING",
    Workout = "WORKOUT",
    Nutrition = "NUTRITION",
    Sleep = "SLEEP",
    Meditation = "MEDITATION",
    Health = "HEALTH",
    Coffee = "COFFEE",
    Eating = "EATING",
    Music = "MUSIC",
    Gaming = "GAMING",
    Cooking = "COOKING"
}

// UI design mockup (Screen 2) ke top toggles (Daily, Weekly, Monthly)
export enum HabitFrequency {
    Daily = "DAILY",
    Weekly = "WEEKLY",
    Monthly = "MONTHLY"
}

// 🎨 2. TYPESCRIPT INTERFACE (Habit Data Structure Blueprint)
export interface IHabit extends Document {
    userId: Types.ObjectId;   // Kis user ki habit hai (User collection se link)
    name: string;             // Habit ka naam (e.g., "Drink 7 glasses of water")
    icon?: HabitIcon;          // Enum filter asset type
    frequency: HabitFrequency; // Frequency filter type
    targetValue?: number;      // Kitni baar karna hai (e.g., 7 ya 40)
    unit?: string;             // Measurement unit (e.g., "glasses", "minutes")
    completedDates: string[]; // Tracked history logs (e.g., ["2026-06-22", "2026-06-23"])
    createdAt: Date;
    updatedAt: Date;
}

// 🎨 3. MONGOOSE SCHEMA MAPPING (Database Layer Constraints)
const HabitSchema = new Schema<IHabit>({
    userId: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: [true, "Habit must belong to a specific user account, Awais bhai!"]
    },
    name: {
        type: String,
        required: [true, "Habit name is required!"],
        trim: true
    },
    icon: {
        type: String,
        enum: Object.values(HabitIcon),
        default: HabitIcon.Water
    },
    frequency: {
        type: String,
        enum: Object.values(HabitFrequency),
        default: HabitFrequency.Daily
    },
    targetValue: {
        type: Number,
        default: 1
    },
    unit: {
        type: String,
        default: 'times',
        trim: true
    },
    completedDates: {
        type: [String], // Array of date strings to easily filter charts layout data
        default: []
    }
}, {
    timestamps: true
});

// ⚡ Performance Indexing: Jab hum user-wise habits find karenge, queries super-fast chalengi
HabitSchema.index({ userId: 1 });

export const HabitModel = model<IHabit>('Habit', HabitSchema);