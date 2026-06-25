import bcrypt from 'bcryptjs';
import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { UserModel } from '../models/User';

interface IRegisterBody {
    username?: string;
    email?: string;
    password?: string;
}

interface ILoginBody {
    email?: string;
    password?: string;
}

export const registerUser = async (
    req: Request<{}, {}, IRegisterBody>,
    res: Response
): Promise<void> => {
    try {
        const username = req.body.username?.trim();
        const email = req.body.email?.trim().toLowerCase();
        const { password } = req.body;

        if (!username || !email || !password) {
            res.status(400).json({ success: false, message: 'Please fill all fields.' });
            return;
        }

        const existingUser = await UserModel.findOne({ email });
        if (existingUser) {
            res.status(409).json({ success: false, message: 'This email is already registered.' });
            return;
        }

        const passwordHash = await bcrypt.hash(password, 10);
        const newUser = await UserModel.create({ username, email, passwordHash });

        res.status(201).json({
            success: true,
            message: 'User registered successfully.',
            user: {
                id: newUser._id,
                username: newUser.username,
                email: newUser.email
            }
        });
    } catch (error: unknown) {
        // Also handle a duplicate email caused by two simultaneous requests.
        if (
            typeof error === 'object' &&
            error !== null &&
            'code' in error &&
            error.code === 11000
        ) {
            res.status(409).json({ success: false, message: 'This email is already registered.' });
            return;
        }

        res.status(500).json({ success: false, message: 'Server error during registration.' });
    }
};

export const loginUser = async (
    req: Request<{}, {}, ILoginBody>,
    res: Response
): Promise<void> => {
    try {
        const email = req.body.email?.trim().toLowerCase();
        const { password } = req.body;

        if (!email || !password) {
            res.status(400).json({ success: false, message: 'Please provide email and password.' });
            return;
        }

        const user = await UserModel.findOne({ email });
        if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
            res.status(401).json({ success: false, message: 'Invalid email or password.' });
            return;
        }

        const jwtSecret = process.env.JWT_SECRET;
        if (!jwtSecret) {
            res.status(500).json({ success: false, message: 'JWT_SECRET is missing on the server.' });
            return;
        }

        const token = jwt.sign(
            { userId: user._id.toString(), email: user.email },
            jwtSecret,
            { expiresIn: '7d' }
        );

        res.status(200).json({
            success: true,
            message: 'Login successful.',
            token,
            user: {
                id: user._id,
                username: user.username,
                email: user.email
            }
        });
    } catch {
        res.status(500).json({ success: false, message: 'Server error during login.' });
    }
};
