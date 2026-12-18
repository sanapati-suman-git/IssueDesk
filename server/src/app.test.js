
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from './app.js';

describe('API foundation', () => {
  it('returns database readiness without requiring an Origin header', async () => {
    const app = createApp({ isDatabaseReady: () => true });
    const response = await request(app).get('/api/health');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      data: { status: 'ok', database: 'connected' }
    });
  });

  it('allows requests from a configured frontend origin', async () => {
    const app = createApp({
      isDatabaseReady: () => true,
      clientOrigin: 'http://localhost:5173,https://issuedesk.example.com'
    });

    const response = await request(app)
      .get('/api/health')
      .set('Origin', 'https://issuedesk.example.com');

    expect(response.status).toBe(200);
    expect(response.headers['access-control-allow-origin'])
      .toBe('https://issuedesk.example.com');
  });

  it('does not allow an unconfigured frontend origin', async () => {
    const app = createApp({
      isDatabaseReady: () => true,
      clientOrigin: 'http://localhost:5173,https://issuedesk.example.com'
    });

    const response = await request(app)
      .get('/api/health')
      .set('Origin', 'https://untrusted.example.com');

    expect(response.status).toBe(200);
    expect(response.headers['access-control-allow-origin']).toBeUndefined();
  });

  it('supports requests without an Origin header', async () => {
    const app = createApp({ isDatabaseReady: () => true });

    const response = await request(app).get('/api/health');

    expect(response.status).toBe(200);
    expect(response.body.data.status).toBe('ok');
  });

  it('returns a consistent error envelope for disconnected health and missing routes', async () => {
    const app = createApp({ isDatabaseReady: () => false });
    const unhealthy = await request(app).get('/api/health');
    const missing = await request(app).get('/api/not-a-route');

    expect(unhealthy.status).toBe(503);
    expect(unhealthy.body.error.code).toBe('DATABASE_UNAVAILABLE');
    expect(missing.status).toBe(404);
    expect(missing.body.error.code).toBe('NOT_FOUND');
  });

  it('returns a validation-safe error for malformed JSON', async () => {
    const app = createApp({ isDatabaseReady: () => true });
    const response = await request(app)
      .post('/api/test')
      .set('Content-Type', 'application/json')
      .send('{');

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('INVALID_JSON');
  });

  it('returns a consistent error envelope when rate limited', async () => {
    const app = createApp({
      isDatabaseReady: () => true,
      rateLimitLimit: 1
    });

    await request(app).get('/api/not-a-route');
    const response = await request(app).get('/api/not-a-route');

    expect(response.status).toBe(429);
    expect(response.body).toEqual({
      error: {
        code: 'RATE_LIMITED',
        message: 'Too many requests.'
      }
    });
  });

  it('does not rate limit health checks', async () => {
    const app = createApp({
      isDatabaseReady: () => true,
      rateLimitLimit: 1
    });

    const first = await request(app).get('/api/health');
    const second = await request(app).get('/api/health');

    expect(first.status).toBe(200);
    expect(second.status).toBe(200);
  });
});
