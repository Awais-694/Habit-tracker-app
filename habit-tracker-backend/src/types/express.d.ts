import { Request } from 'express';

// 🎨 TypeScript Declaration Merging (Express ke global namespace ko extend karna)
declare global {
    namespace Express {
        interface Request {
            // Humne Express ko bataya ke request ke andar 'currentUser' ka data bhi ho sakta hai
            currentUser?: {
                userId: string;
                email: string;
            };
        }
    }
}