import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import app from '../app';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

describe('Saved Posts Forum API Integration Tests', () => {
    let aliceToken: string;
    let bobToken: string;
    let aliceId: number;
    let bobId: number;
    let nextjsCourseId: number;
    let dbCourse2Id: number;
    let alicePostId: number;
    let extraPostId: number;

    beforeAll(async () => {
        // Retrieve seeded content for testing
        const aliceUser = await prisma.user.findUnique({ where: { email: 'alice@example.com' } });
        const bobUser = await prisma.user.findUnique({ where: { email: 'bob@example.com' } });
        const c1 = await prisma.course.findFirst({ where: { title: { contains: 'Next.js' } } });
        const c2 = await prisma.course.findFirst({ where: { title: { contains: 'Database' } } });

        if (!aliceUser || !bobUser || !c1 || !c2) {
            throw new Error('Database is not seeded properly');
        }

        aliceId = aliceUser.id;
        bobId = bobUser.id;
        nextjsCourseId = c1.id;
        dbCourse2Id = c2.id;

        // Retrieve active posts
        const p1 = await prisma.post.findFirst({ where: { courseId: nextjsCourseId } });
        const p2 = await prisma.post.findFirst({ where: { courseId: dbCourse2Id } });

        if (!p1 || !p2) {
            throw new Error('Database posts not seeded properly');
        }

        alicePostId = p1.id;
        extraPostId = p2.id; // Bob's database course post

        // Log in alice and bob to acquire tokens
        const aliceLogin = await request(app)
            .post('/api/auth/login')
            .send({ email: 'alice@example.com', password: 'password123' });
        aliceToken = aliceLogin.body.token;

        const bobLogin = await request(app)
            .post('/api/auth/login')
            .send({ email: 'bob@example.com', password: 'password123' });
        bobToken = bobLogin.body.token;
    });

    // 1. Authentication
    it('should return 401 Unauthorized if token is missing', async () => {
        const res = await request(app).get('/api/courses');
        expect(res.status).toBe(401);
    });

    it('should return 401 Unauthorized for invalid token', async () => {
        const res = await request(app)
            .get('/api/courses')
            .set('Authorization', 'Bearer invalid-token');
        expect(res.status).toBe(401);
    });

    // 2. Courses Access
    it('should get enrolled courses for logged in user', async () => {
        const res = await request(app)
            .get('/api/courses')
            .set('Authorization', `Bearer ${aliceToken}`);

        expect(res.status).toBe(200);
        expect(Array.isArray(res.body)).toBe(true);
        expect(res.body.length).toBeGreaterThanOrEqual(1);
    });

    // 3. Authorization on Feed
    it('should return 403 Forbidden if not enrolled in course', async () => {
        // Alice is NOT enrolled in CS-201 (DB course), only Bob is enrolled.
        const res = await request(app)
            .get(`/api/courses/${dbCourse2Id}/posts`)
            .set('Authorization', `Bearer ${aliceToken}`);

        expect(res.status).toBe(403);
        expect(res.body.error).toContain('enrolled');
    });

    it('should fetch paginated posts for enrolled course', async () => {
        const res = await request(app)
            .get(`/api/courses/${nextjsCourseId}/posts`)
            .set('Authorization', `Bearer ${aliceToken}`);

        expect(res.status).toBe(200);
        expect(res.body).toHaveProperty('posts');
        expect(res.body).toHaveProperty('pagination');
        expect(Array.isArray(res.body.posts)).toBe(true);
    });

    // 4. Bookmark Actions (Save / Unsave)
    it('should save a post successfully (and be idempotent)', async () => {
        const res1 = await request(app)
            .post(`/api/posts/${alicePostId}/save`)
            .set('Authorization', `Bearer ${aliceToken}`);
        expect(res1.status).toBe(200);

        const res2 = await request(app)
            .post(`/api/posts/${alicePostId}/save`)
            .set('Authorization', `Bearer ${aliceToken}`);
        expect(res2.status).toBe(200);
    });

    it('should fail with 403 when saving a post from an unenrolled course', async () => {
        const res = await request(app)
            .post(`/api/posts/${extraPostId}/save`)
            .set('Authorization', `Bearer ${aliceToken}`);
        expect(res.status).toBe(403);
    });

    it('should retrieve saved posts for the authenticated user only', async () => {
        // Alice fetches her own saved posts
        const res = await request(app)
            .get(`/api/users/${aliceId}/saved`)
            .set('Authorization', `Bearer ${aliceToken}`);
        expect(res.status).toBe(200);
        expect(Array.isArray(res.body.posts)).toBe(true);

        // Alice fetches Bob's saved posts -> 403 Forbidden
        const resForbidden = await request(app)
            .get(`/api/users/${bobId}/saved`)
            .set('Authorization', `Bearer ${aliceToken}`);
        expect(resForbidden.status).toBe(403);
    });

    it('should unsave a post (soft delete)', async () => {
        // Alice unsaves her post
        const resUnsave = await request(app)
            .delete(`/api/posts/${alicePostId}/save`)
            .set('Authorization', `Bearer ${aliceToken}`);
        expect(resUnsave.status).toBe(200);

        // Verify it is no longer returned in saved list
        const resSaved = await request(app)
            .get(`/api/users/${aliceId}/saved`)
            .set('Authorization', `Bearer ${aliceToken}`);

        const wasSaved = resSaved.body.posts.some((p: any) => p.id === alicePostId);
        expect(wasSaved).toBe(false);

        // Verify it can be resaved (reactivated)
        const resResave = await request(app)
            .post(`/api/posts/${alicePostId}/save`)
            .set('Authorization', `Bearer ${aliceToken}`);
        expect(resResave.status).toBe(200);

        // Verify it is back in active saved list
        const resSaved2 = await request(app)
            .get(`/api/users/${aliceId}/saved`)
            .set('Authorization', `Bearer ${aliceToken}`);
        const isSavedNow = resSaved2.body.posts.some((p: any) => p.id === alicePostId);
        expect(isSavedNow).toBe(true);
    });
});
