import { Request, Response } from 'express';
import { isValidObjectId } from 'mongoose';
import { HabitFrequency, HabitIcon, HabitModel } from '../models/Habit';

interface ICreateHabitBody {
    name?: string;
    icon?: HabitIcon;
    frequency?: HabitFrequency;
    targetValue?: number;
    unit?: string;
}

interface IToggleHabitBody {
    dateStr?: string;
}

export const createHabit = async (
    req: Request<{}, {}, ICreateHabitBody>,
    res: Response
): Promise<void> => {
    try {
        const currentUserId = req.currentUser?.userId;
        const name = req.body.name?.trim();
        const { icon, frequency, targetValue, unit } = req.body;

        if (!currentUserId) {
            res.status(401).json({ success: false, message: 'Unauthorized session.' });
            return;
        }

        if (
            !name ||
            !frequency ||
            !Object.values(HabitFrequency).includes(frequency) ||
            (icon && !Object.values(HabitIcon).includes(icon))
        ) {
            res.status(400).json({ success: false, message: 'Please provide valid habit fields.' });
            return;
        }

        const habit = await HabitModel.create({
            userId: currentUserId,
            name,
            icon: icon || undefined,
            frequency,
            targetValue: targetValue !== undefined ? targetValue : undefined,
            unit: unit?.trim() || undefined,
            completedDates: []
        });

        res.status(201).json({ success: true, message: 'Habit added successfully.', habit });
    } catch {
        res.status(500).json({ success: false, message: 'Server error during habit creation.' });
    }
};

export const getUserHabits = async (req: Request, res: Response): Promise<void> => {
    try {
        const currentUserId = req.currentUser?.userId;

        if (!currentUserId) {
            res.status(401).json({ success: false, message: 'Unauthorized session.' });
            return;
        }

        const habits = await HabitModel.find({ userId: currentUserId }).sort({ createdAt: -1 });
        res.status(200).json({ success: true, count: habits.length, habits });
    } catch {
        res.status(500).json({ success: false, message: 'Server error while fetching habits.' });
    }
};

export const toggleHabitDate = async (
    req: Request<{ id: string }, {}, IToggleHabitBody>,
    res: Response
): Promise<void> => {
    try {
        const currentUserId = req.currentUser?.userId;
        const { id } = req.params;
        const { dateStr } = req.body;

        if (!currentUserId) {
            res.status(401).json({ success: false, message: 'Unauthorized session.' });
            return;
        }

        if (!isValidObjectId(id)) {
            res.status(400).json({ success: false, message: 'Invalid habit ID.' });
            return;
        }

        if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
            res.status(400).json({
                success: false,
                message: 'A valid date in YYYY-MM-DD format is required.'
            });
            return;
        }

        const habit = await HabitModel.findOne({ _id: id, userId: currentUserId });
        if (!habit) {
            res.status(404).json({ success: false, message: 'Habit not found.' });
            return;
        }

        const dateIndex = habit.completedDates.indexOf(dateStr);
        if (dateIndex >= 0) {
            habit.completedDates.splice(dateIndex, 1);
        } else {
            habit.completedDates.push(dateStr);
        }

        await habit.save();

        res.status(200).json({
            success: true,
            message: dateIndex >= 0 ? 'Habit marked incomplete.' : 'Habit marked complete.',
            completedDates: habit.completedDates
        });
    } catch {
        res.status(500).json({ success: false, message: 'Server error while toggling habit.' });
    }
};

export const deleteHabit = async (
    req: Request<{ id: string }>,
    res: Response
): Promise<void> => {
    try {
        const currentUserId = req.currentUser?.userId;
        const { id } = req.params;

        if (!currentUserId) {
            res.status(401).json({ success: false, message: 'Unauthorized session.' });
            return;
        }

        if (!isValidObjectId(id)) {
            res.status(400).json({ success: false, message: 'Invalid habit ID.' });
            return;
        }

        const deletedHabit = await HabitModel.findOneAndDelete({
            _id: id,
            userId: currentUserId
        });

        if (!deletedHabit) {
            res.status(404).json({ success: false, message: 'Habit not found.' });
            return;
        }

        res.status(200).json({ success: true, message: 'Habit deleted successfully.' });
    } catch {
        res.status(500).json({ success: false, message: 'Server error while deleting habit.' });
    }
};
