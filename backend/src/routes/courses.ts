import { Router, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { authMiddleware, AuthRequest } from '../middleware/auth';

const prisma = new PrismaClient();
const router = Router();

router.use(authMiddleware);

// GET /api/courses
router.get('/', async (req: AuthRequest, res: Response) => {
    const userId = req.user!.id;
    try {
        const enrollments = await prisma.enrollment.findMany({
            where: { userId },
            include: { course: true },
            orderBy: { course: { title: 'asc' } },
        });

        const courses = enrollments.map((e: (typeof enrollments)[number]) => e.course);
        res.json(courses);
    } catch (error) {
        console.error('Fetch courses error:', error);
        res.status(500).json({ error: 'Internal server error fetching enrolled courses' });
    }
});

export default router;
