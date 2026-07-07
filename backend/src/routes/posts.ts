import { Router, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { authMiddleware, AuthRequest } from '../middleware/auth';
import { canUnsave, getSaveAction } from '../domain/save-logic';

const prisma = new PrismaClient();
const router = Router();

router.use(authMiddleware);

// GET /api/courses/:courseId/posts?page=N&limit=K
// Returns the feed of posts for a course (newest first, paginated)
router.get('/courses/:courseId/posts', async (req: AuthRequest, res: Response) => {
    const courseId = parseInt(req.params.courseId);
    const userId = req.user!.id;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    if (isNaN(courseId)) {
        return res.status(400).json({ error: 'Invalid course ID' });
    }

    try {
        // 1. Verify course existence
        const course = await prisma.course.findUnique({
            where: { id: courseId },
        });
        if (!course) {
            return res.status(404).json({ error: 'Course not found' });
        }

        // 2. Verify student's enrollment
        const enrollment = await prisma.enrollment.findUnique({
            where: { userId_courseId: { userId, courseId } },
        });
        if (!enrollment) {
            return res.status(403).json({ error: 'A student can only view posts in their enrolled courses' });
        }

        // 3. Query posts and calculate count (paginated, descending order)
        const [posts, total] = await prisma.$transaction([
            prisma.post.findMany({
                where: { courseId },
                skip,
                take: limit,
                orderBy: { createdAt: 'desc' },
                include: {
                    author: {
                        select: { id: true, name: true, email: true },
                    },
                    saves: {
                        where: { deletedAt: null },
                    },
                },
            }),
            prisma.post.count({ where: { courseId } }),
        ]);

        // 4. Map DB models to output format with hasSaved/savesCount flags
        const formattedPosts = posts.map((p: (typeof posts)[number]) => {
            const hasSaved = p.saves.some((s: (typeof p.saves)[number]) => s.userId === userId);
            const savesCount = p.saves.length;
            const { saves, ...postDetails } = p;
            return {
                ...postDetails,
                hasSaved,
                savesCount,
            };
        });

        res.json({
            posts: formattedPosts,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        });
    } catch (error) {
        console.error('Fetch posts error:', error);
        res.status(500).json({ error: 'Internal server error fetching posts' });
    }
});

// POST /api/posts/:postId/save
// Save (bookmark) a post (idempotent, supports soft-delete reactivations)
router.post('/posts/:postId/save', async (req: AuthRequest, res: Response) => {
    const postId = parseInt(req.params.postId);
    const userId = req.user!.id;

    if (isNaN(postId)) {
        return res.status(400).json({ error: 'Invalid post ID' });
    }

    try {
        // 1. Verify post existence
        const post = await prisma.post.findUnique({
            where: { id: postId },
        });
        if (!post) {
            return res.status(404).json({ error: 'Post not found' });
        }

        // 2. Verify course enrollment
        const enrollment = await prisma.enrollment.findUnique({
            where: { userId_courseId: { userId, courseId: post.courseId } },
        });
        if (!enrollment) {
            return res.status(403).json({ error: 'A student can only save posts in their enrolled courses' });
        }

        // 3. Check for existing save (active or soft-deleted)
        const existingSave = await prisma.save.findUnique({
            where: { userId_postId: { userId, postId } },
        });

        const action = getSaveAction(existingSave);
        if (action === 'reactivate') {
            // Reactivate soft-deleted save
            await prisma.save.update({
                where: { id: existingSave!.id },
                data: { deletedAt: null },
            });
        } else if (action === 'create') {
            // Create new save
            await prisma.save.create({
                data: { userId, postId },
            });
        }

        res.status(200).json({ success: true, message: 'Post saved successfully' });
    } catch (error) {
        console.error('Save post error:', error);
        res.status(500).json({ error: 'Internal server error saving post' });
    }
});

// DELETE /api/posts/:postId/save
// Unsave a post (performs a soft delete)
router.delete('/posts/:postId/save', async (req: AuthRequest, res: Response) => {
    const postId = parseInt(req.params.postId);
    const userId = req.user!.id;

    if (isNaN(postId)) {
        return res.status(400).json({ error: 'Invalid post ID' });
    }

    try {
        // 1. Verify post existence
        const post = await prisma.post.findUnique({
            where: { id: postId },
        });
        if (!post) {
            return res.status(404).json({ error: 'Post not found' });
        }

        // 2. Find active save record
        const existingSave = await prisma.save.findUnique({
            where: { userId_postId: { userId, postId } },
        });

        if (!canUnsave(existingSave) || !existingSave) {
            return res.status(404).json({ error: 'Post is not bookmarked' });
        }

        // 3. Apply soft delete by setting deletedAt
        await prisma.save.update({
            where: { id: existingSave.id },
            data: { deletedAt: new Date() },
        });

        res.status(200).json({ success: true, message: 'Post unsaved successfully' });
    } catch (error) {
        console.error('Unsave post error:', error);
        res.status(500).json({ error: 'Internal server error unsaving post' });
    }
});

export default router;
