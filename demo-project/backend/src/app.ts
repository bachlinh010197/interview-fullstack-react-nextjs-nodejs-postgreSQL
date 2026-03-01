import express from 'express';
import cors from 'cors';
import { config } from './config';
import { errorHandler } from './shared/middleware/errorHandler';
import taskRoutes from './modules/tasks/tasks.routes';

const app = express();

// Middleware
app.use(cors({ origin: config.cors.origin }));
app.use(express.json());

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Routes
app.use('/api/tasks', taskRoutes);

// Error handling
app.use(errorHandler);

export default app;
