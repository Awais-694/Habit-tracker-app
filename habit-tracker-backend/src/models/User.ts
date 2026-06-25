import { Schema, model, Document } from 'mongoose';

// 🎨 1. TYPESCRIPT INTERFACE (Hamare Code Ka Strict Naksha)
// extends Document karne se Mongoose ki default fields (jaise _id, createdAt, updatedAt) isme shamil ho jati hain
export interface IUser extends Document {
    username: string;
    email: string;
    passwordHash: string;
    createdAt: Date;
    updatedAt: Date;
}

// 🎨 2. MONGOOSE SCHEMA (MongoDB Database Ke Liye Validation Mapping)
// Humne generic type <IUser> pass ki hai taake schema interface ke sath strictly bind ho jaye
const UserSchema = new Schema<IUser>({
    username: { 
        type: String, 
        required: [true, "Username is required, Awais bhai!"], 
        trim: true 
    },
    email: { 
        type: String, 
        required: [true, "Email is required!"], 
        unique: true, 
        lowercase: true,
        trim: true 
    },
    passwordHash: { 
        type: String, 
        required: [true, "Password encryption hash is required!"] 
    }
}, {
    // Yeh setting automatically 'createdAt' aur 'updatedAt' ke timestamps manage karegi
    timestamps: true 
});

// 🎨 3. MODEL EXPORT
// Ab poore project ke controllers mein jab hum UserModel use karenge to full auto-complete support milega
export const UserModel = model<IUser>('User', UserSchema);