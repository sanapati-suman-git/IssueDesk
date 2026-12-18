import express from 'express';
import request from 'supertest';
import { z } from 'zod';
import { describe, expect, it, vi } from 'vitest';
import { errorHandler } from '../middleware/errorHandler.js';
import { validate } from '../middleware/validate.js';

describe('request validation errors', () => {
  it('returns safe paths and generic messages without submitted values or raw Zod issues', async () => {
    const app = express();
    app.use(express.json());
    app.post('/validate', validate(z.object({
      email: z.string().email(),
      password: z.string().min(12)
    })), (_request, response) => response.json({ data: 'ok' }));
    app.use(errorHandler);

    const response = await request(app)
      .post('/validate')
      .send({ email: 'private-submitted-value', password: 'short' });
    const responseText = JSON.stringify(response.body);

    expect(response.status).toBe(400);
    expect(response.body.error.message).toBe('Request validation failed.');
    expect(response.body.error.details).toEqual([
      { path: 'email', message: 'Invalid value.' },
      { path: 'password', message: 'Invalid value.' }
    ]);
    expect(responseText).not.toContain('private-submitted-value');
    expect(responseText).not.toContain('Invalid email');
    expect(responseText).not.toContain('"code":"invalid_string"');
  });

  it('returns a consistent error envelope for oversized JSON requests', async () => {
    const app = express();
    app.use(express.json({ limit: '32b' }));
    app.post('/oversized', (_request, response) => response.json({ data: 'ok' }));
    app.use(errorHandler);

    const response = await request(app)
      .post('/oversized')
      .send({ payload: 'x'.repeat(100) });

    expect(response.status).toBe(413);
    expect(response.body).toEqual({
      error: { code: 'PAYLOAD_TOO_LARGE', message: 'Request body exceeds the allowed size.' }
    });
  });

  it('logs only safe metadata for internal errors', async () => {
    const app = express();
    app.get('/internal-error', (_request, _response, next) => {
      const error = new Error('internal-error-marker');
      error.code = 'MONGODB_CONNECTION_FAILED';
      next(error);
    });
    app.use(errorHandler);
    const logger = vi.spyOn(console, 'error').mockImplementation(() => {});

    try {
      const response = await request(app).get('/internal-error');
      const logged = JSON.stringify(logger.mock.calls);

      expect(response.status).toBe(500);
      expect(response.body).toEqual({
        error: { code: 'INTERNAL_ERROR', message: 'An unexpected error occurred.' }
      });
      expect(logged).toContain('MONGODB_CONNECTION_FAILED');
      expect(logged).not.toContain('internal-error-marker');
    } finally {
      logger.mockRestore();
    }
  });
});
