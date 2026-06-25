import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

// 🎨 Token ke andar chupay huve payload ka structural naksha
interface IDecodedToken {
    userId: string;
    email: string;
    iat: number;
    exp: number;
}

export const protectRoute = (req: Request, res: Response, next: NextFunction): void => {
    try {
        // 1. Request Headers se Authorization header nikala
        const authHeader = req.headers.authorization;

        // Validation Check: Agar header hi majood na ho ya format 'Bearer token' na ho to block kar do
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            res.status(401).json({ 
                success: false, 
                message: "Access Denied: No token provided or format is invalid, Awais bhai!" 
            });
            return;
        }

        // 2. Header se actual token string ko split karke alag kiya (Bearer XXXXXXX -> XXXXXXX)
        const token = authHeader.split(' ')[1];

        // 3. Environment variable se secret key nikali aur verify ki
        const jwtSecret = process.env.JWT_SECRET;
        if (!jwtSecret) {
            res.status(500).json({ success: false, message: "JWT Secret is missing in server configs." });
            return;
        }

        // 4. 🧠 TS Concept: Token ko verify kiya aur Type Assertion 'as' se strict model diya
        const decoded = jwt.verify(token, jwtSecret) as IDecodedToken;

        // 5. ✓ Declaration Merging ka kamaal: Request object mein user data safely inject ho gaya!
        req.currentUser = {
            userId: decoded.userId,
            email: decoded.email
        };

        // 6. Aglay controller/function ki taraf bhej diya
        next();

    } catch (error: unknown) {
        // Token expire ho gaya ho ya kisi ne tamper karne ki koshish ki ho
        res.status(403).json({ 
            success: false, 
            message: "Authentication Failed: Token is expired or corrupted." 
        });
    }
};