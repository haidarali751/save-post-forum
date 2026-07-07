import { config } from 'dotenv';
import { resolve } from 'path';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

// Load shared env from monorepo root (includes DATABASE_URL for Docker Postgres)
config({ path: resolve(__dirname, '../../.env') });

const prisma = new PrismaClient();

async function main() {
    // Clear existing database records and reset ID sequences
    await prisma.save.deleteMany();
    await prisma.post.deleteMany();
    await prisma.enrollment.deleteMany();
    await prisma.course.deleteMany();
    await prisma.user.deleteMany();

    const passwordHash = await bcrypt.hash('password123', 10);

    // 1. Create Users
    const alice = await prisma.user.create({
        data: {
            name: 'Alice Smith',
            email: 'alice@example.com',
            password: passwordHash,
        },
    });

    const bob = await prisma.user.create({
        data: {
            name: 'Bob Johnson',
            email: 'bob@example.com',
            password: passwordHash,
        },
    });

    const charlie = await prisma.user.create({
        data: {
            name: 'Charlie Brown',
            email: 'charlie@example.com',
            password: passwordHash,
        },
    });

    // 2. Create Courses
    const nextjsCourse = await prisma.course.create({
        data: {
            title: 'Introduction to Next.js App Router (CS-101)',
        },
    });

    const expressCourse = await prisma.course.create({
        data: {
            title: 'Building REST APIs with Express & Prisma (CS-102)',
        },
    });

    const databasesCourse = await prisma.course.create({
        data: {
            title: 'Advanced Database Systems (CS-201)',
        },
    });

    // 3. Enroll Users (Enrollments)
    // Alice is enrolled in Course 101 and 102
    await prisma.enrollment.createMany({
        data: [
            { userId: alice.id, courseId: nextjsCourse.id },
            { userId: alice.id, courseId: expressCourse.id },
        ],
    });

    // Bob is enrolled in Course 102 and 201
    await prisma.enrollment.createMany({
        data: [
            { userId: bob.id, courseId: expressCourse.id },
            { userId: bob.id, courseId: databasesCourse.id },
        ],
    });

    // Charlie is enrolled in Course 101
    await prisma.enrollment.createMany({
        data: [
            { userId: charlie.id, courseId: nextjsCourse.id },
        ],
    });

    // 4. Create Posts
    // CS-101 Posts
    const p1 = await prisma.post.create({
        data: {
            content: 'Hey class! What is the difference between Server Components and Client Components? When should I use use client?',
            authorId: alice.id,
            courseId: nextjsCourse.id,
        },
    });

    const p2 = await prisma.post.create({
        data: {
            content: 'I highly recommend checking out TanStack Query for state hydration and caching. It makes client-side synchronization seamless!',
            authorId: charlie.id,
            courseId: nextjsCourse.id,
        },
    });

    // CS-102 Posts
    const p3 = await prisma.post.create({
        data: {
            content: 'To prevent SQL injections, always use parameterized queries. Thankfully, Prisma ORM handles parameterization automatically.',
            authorId: bob.id,
            courseId: expressCourse.id,
        },
    });

    const p4 = await prisma.post.create({
        data: {
            content: 'Is anyone experienced with setting up CORS middleware for multiple subdomains under Express? Having some issues with credentials.',
            authorId: alice.id,
            courseId: expressCourse.id,
        },
    });

    // Additional Posts (10 posts by Alice in Next.js course)
    const p5 = await prisma.post.createMany({
        data: [
            {
                content: 'Can someone explain how React Server Components improve performance compared to traditional client-side rendering?',
                authorId: alice.id,
                courseId: nextjsCourse.id,
            },
            {
                content: 'I just learned about nested layouts in the App Router. They make complex dashboards much easier to organize.',
                authorId: alice.id,
                courseId: nextjsCourse.id,
            },
            {
                content: 'Has anyone tried deploying a Next.js app on Vercel with a custom domain? Any common issues to watch out for?',
                authorId: alice.id,
                courseId: nextjsCourse.id,
            },
            {
                content: 'Dynamic routes using the new App Router are much cleaner than the old Pages Router. Really enjoying the new approach.',
                authorId: alice.id,
                courseId: nextjsCourse.id,
            },
            {
                content: 'What is the best way to implement authentication in Next.js? NextAuth or a custom JWT solution?',
                authorId: alice.id,
                courseId: nextjsCourse.id,
            },
            {
                content: 'I started using Server Actions and they significantly reduced the amount of API boilerplate in my project.',
                authorId: alice.id,
                courseId: nextjsCourse.id,
            },
            {
                content: 'For large projects, do you prefer Zustand, Redux Toolkit, or Context API for state management?',
                authorId: alice.id,
                courseId: nextjsCourse.id,
            },
            {
                content: 'Image optimization with the Next.js Image component is impressive. My Lighthouse score improved a lot.',
                authorId: alice.id,
                courseId: nextjsCourse.id,
            },
            {
                content: 'What are your favorite techniques for improving Core Web Vitals in a Next.js application?',
                authorId: alice.id,
                courseId: nextjsCourse.id,
            },
            {
                content: 'I am building a course discussion platform using Next.js, Prisma, and PostgreSQL. Loving the developer experience so far!',
                authorId: alice.id,
                courseId: nextjsCourse.id,
            },
        ],
    });

    // CS-201 Posts
    const p6 = await prisma.post.create({
        data: {
            content: 'Soft deletes are clean when we want to keep trace records without cluttering primary queries. Just add a deletedAt timestamp!',
            authorId: bob.id,
            courseId: databasesCourse.id,
        },
    });

    // 5. Seed some initial saves (e.g. Alice saves Charlie's post)
    await prisma.save.create({
        data: {
            userId: alice.id,
            postId: p2.id,
        },
    });

    await prisma.save.create({
        data: {
            userId: bob.id,
            postId: p3.id,
        },
    });

    console.log('Database seeded successfully.');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
