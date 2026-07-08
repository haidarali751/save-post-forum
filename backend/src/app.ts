import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import bodyParser from 'body-parser';
import { config } from 'dotenv';
import { resolve } from 'path';
import authRouter from './routes/auth';
import coursesRouter from './routes/courses';
import usersRouter from './routes/users';
import postsRouter from './routes/posts';

// Load shared env from monorepo root (includes DATABASE_URL for Docker Postgres)
config({ path: resolve(__dirname, '../../.env') });

const app = express();
const PORT = process.env.PORT || 4000;

// Apply Helmet security headers
app.use(helmet());

const allowedOrigins = (process.env.CORS_ALLOWED_ORIGINS
    ?? 'http://localhost:3000')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

// Enable CORS for frontend client
app.use(cors({
    origin(origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, origin ?? allowedOrigins[0]);
            return;
        }
        callback(new Error(`Origin ${origin} not allowed by CORS`));
    },
    credentials: true,
    methods: ['GET', 'POST', 'DELETE', 'OPTIONS', 'PUT', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Cookie']
}));

// Parse request body payloads
app.use(bodyParser.json({ limit: '1mb' }));
app.use(bodyParser.urlencoded({ extended: true }));

// Healthy check api
app.get('/api', (req, res) => {
    res.json({ message: 'Welcome to the Saved Posts Forum API' });
});

// Mount modular sub-routers
app.use('/api/auth', authRouter);
app.use('/api/courses', coursesRouter);
app.use('/api/users', usersRouter);
app.use('/api', postsRouter); // Exposes /courses/:courseId/posts and /posts/:postId/save

// Global error handler
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error('Unhandled Server Error:', err);
    const status = err.status || 500;
    res.status(status).json({
        error: err.message || 'Internal Server Error',
    });
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});

export default app;
