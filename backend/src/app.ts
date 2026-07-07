import express from 'express';
import { config } from 'dotenv';
import { resolve } from 'path';

// Load shared env from monorepo root
config({ path: resolve(__dirname, '../../.env') });

const app = express();
const PORT = process.env.PORT || 4000;

app.use(express.json());

// Bootstrap endpoint
app.get('/api', (_req, res) => {
    res.json({ message: 'Backend bootstrap is running' });
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});

export default app;
