import cors from 'cors';
import dotenv from 'dotenv';
import express, { Application, Request, Response } from 'express';
import { connectDB } from './config/db';
import authRoutes from './routes/auth.routes';
import habitRoutes from './routes/habit.routes';

dotenv.config({ quiet: true });

const app: Application = express();

app.use(cors());
app.use(express.json());

app.get('/', (_req: Request, res: Response) => {
    res.status(200).json({
        success: true,
        message: 'Habit Tracker API is running.'
    });
});

app.use('/api/auth', authRoutes);
app.use('/api/habits', habitRoutes);

const PORT = Number(process.env.PORT) || 5000;

const startServer = async (): Promise<void> => {
    try {
        // Do not accept requests until the database is ready.
        await connectDB();

        app.listen(PORT, () => {
            console.log(`Server is running at: http://localhost:${PORT}`);
        });
    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : 'Unknown database error';
        console.error(`Database connection error: ${message}`);
        process.exit(1);
    }
};

void startServer();
