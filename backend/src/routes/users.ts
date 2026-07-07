import { Router, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { authMiddleware, AuthRequest } from '../middleware/auth';

const prisma = new PrismaClient();
const router = Router();

router.use(authMiddleware);

// GET /api/users/:userId/saved?page=N&limit=K
// Returns paginated list of posts saved by the given user
router.get('/:userId/saved', async (req: AuthRequest, res: Response) => {
    const userId = parseInt(req.params.userId);
    const authUserId = req.user!.id;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    if (isNaN(userId)) {
        return res.status(400).json({ error: 'Invalid user ID' });
    }

    // Authorization: students can only access their own saved posts
    if (userId !== authUserId) {
        return res.status(403).json({ error: 'Access denied: You can only view your own saved posts' });
    }

    try {
        // 1. Fetch active saves, ordering by save creation date (newest saved first)
        const [saves, total] = await prisma.$transaction([
            prisma.save.findMany({
                where: {
                    userId,
                    deletedAt: null,
                },
                skip,
                take: limit,
                orderBy: { createdAt: 'desc' },
                include: {
                    post: {
                        include: {
                            author: {
                                select: { id: true, name: true, email: true },
                            },
                            course: {
                                select: { id: true, title: true },
                            },
                            saves: {
                                where: { deletedAt: null },
                            },
                        },
                    },
                },
            }),
            prisma.save.count({
                where: {
                    userId,
                    deletedAt: null,
                },
            }),
        ]);

        // 2. Map save records back to post structure with isSaved/savesCount
        const formattedSavedPosts = saves.map((s: (typeof saves)[number]) => {
            const p = s.post;
            const hasSaved = p.saves.some((saveRec: (typeof p.saves)[number]) => saveRec.userId === authUserId);
            const savesCount = p.saves.length;

            const { saves: _, ...postDetails } = p;
            return {
                ...postDetails,
                hasSaved,
                savesCount,
                savedAt: s.createdAt,
            };
        });

        res.json({
            posts: formattedSavedPosts,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        });
    } catch (error) {
        console.error('Fetch saved posts error:', error);
        res.status(500).json({ error: 'Internal server error fetching saved posts' });
    }
});

export default router;
