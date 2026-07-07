import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export interface AuthRequest extends Request {
    user?: {
        id: number;
        email: string;
        name: string;
    };
}

export function authMiddleware(req: AuthRequest, res: Response, next: NextFunction) {
    let token: string | undefined;

    // 1. Check Authorization header
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
        token = authHeader.split(' ')[1];
    }

    // 2. Check Cookie header manually to avoid needing extra packages
    if (!token && req.headers.cookie) {
        const cookies = req.headers.cookie.split(';').reduce((acc, cookieStr) => {
            const idx = cookieStr.indexOf('=');
            if (idx !== -1) {
                const key = cookieStr.substring(0, idx).trim();
                const val = cookieStr.substring(idx + 1).trim();
                acc[key] = val;
            }
            return acc;
        }, {} as Record<string, string>);
        token = cookies['token'];
    }

    if (!token) {
        return res.status(401).json({ error: 'Authentication required' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'super-secret-key-12345-that-is-very-long') as any;
        req.user = {
            id: decoded.id,
            email: decoded.email,
            name: decoded.name,
        };
        next();
    } catch (error) {
        return res.status(401).json({ error: 'Invalid or expired token' });
    }
}
