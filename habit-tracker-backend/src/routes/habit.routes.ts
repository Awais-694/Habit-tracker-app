import { Router } from 'express';
import { createHabit, getUserHabits, toggleHabitDate, deleteHabit } from '../controllers/habit.controller';
import { protectRoute } from '../middleware/auth.middleware';

const router = Router();

// 🎨 Security Middleware Applied Globally to all Habit Routes
// Is line ke neeche jitne bhi routes hain, un sab par token checking lazmi ho gayi hai!
router.use(protectRoute);

// Endpoint: POST /api/habits (Create new habit)
router.post('/', createHabit);

// Endpoint: GET /api/habits (Fetch logged-in user's habits)
router.get('/', getUserHabits);

// Endpoint: PATCH /api/habits/:id/toggle (Toggle done/undone for a date)
router.patch('/:id/toggle', toggleHabitDate);

// Endpoint: DELETE /api/habits/:id (Remove a habit)
router.delete('/:id', deleteHabit);

export default router;