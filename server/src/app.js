import express from 'express';
import cors from 'cors';
import { rateLimit } from 'express-rate-limit';
import helmet from 'helmet';
import { createApiRouter } from './routes/index.js';
import { errorHandler } from './middleware/errorHandler.js';
import { notFound } from './middleware/notFound.js';
import { originCheck } from './middleware/originCheck.js';
import { getDatabaseStatus } from './config/database.js';

export function createApp({
  isDatabaseReady = () => getDatabaseStatus() === 'connected',
  clientOrigin = process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  rateLimitLimit = 300
} = {}) {
  const app = express();
  const allowedOrigins = clientOrigin.split(',').map((origin) => origin.trim());

  app.use(helmet());
  app.use(express.json({ limit: '1mb' }));

  app.use(cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      callback(null, allowedOrigins.includes(origin) ? origin : false);
    },
    credentials: true
  }));

  app.use(rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: rateLimitLimit,
    standardHeaders: true,
    legacyHeaders: false,
    skip: (request) => request.path === '/api/health',
    handler: (_request, response) => {
      response.status(429).json({
        error: {
          code: 'RATE_LIMITED',
          message: 'Too many requests.'
        }
      });
    }
  }));

  app.use('/api', originCheck);
  app.use('/api', createApiRouter({ isDatabaseReady }));
  app.use(notFound);
  app.use(errorHandler);

  return app;
}

export const app = createApp();
