import { EventEmitter } from 'node:events';
import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { createApp } from '../app.js';
import { connectDatabase } from '../config/database.js';
import { shutdownServer, startServer } from '../server.js';

function closeServer(server) {
  return new Promise((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
  });
}

describe('server startup', () => {
  it('connects before listening and serves the health route', async () => {
    const order = [];
    const connect = vi.fn(async () => order.push('connected'));
    const server = await startServer({
      config: { port: 0, clientOrigin: 'http://localhost:5173' },
      connect,
      serverApp: createApp({ isDatabaseReady: () => true })
    });

    try {
      order.push('listening');
      const response = await request(server).get('/api/health');
      expect(order).toEqual(['connected', 'listening']);
      expect(response.status).toBe(200);
      expect(response.body.data.database).toBe('connected');
    } finally {
      await closeServer(server);
    }
  });

  it('does not listen when the database connection fails', async () => {
    const listen = vi.fn();
    const serverApp = { listen };
    const connect = vi.fn(async () => {
      const error = new Error('Connection refused');
      error.code = 'MONGODB_CONNECTION_FAILED';
      throw error;
    });

    await expect(startServer({
      config: { port: 3000, clientOrigin: 'http://localhost:5173' },
      connect,
      serverApp
    })).rejects.toMatchObject({ code: 'MONGODB_CONNECTION_FAILED' });

    expect(listen).not.toHaveBeenCalled();
  });

  it('preserves both connection and cleanup failures during startup', async () => {
    const connectionError = new Error('connection failed');
    const disconnectError = new Error('disconnect failed');
    const disconnect = vi.fn(async () => {
      throw disconnectError;
    });

    let caught;
    try {
      await startServer({
        config: { port: 3000, clientOrigin: 'http://localhost:5173' },
        connect: async () => {
          throw connectionError;
        },
        disconnect
      });
    } catch (error) {
      caught = error;
    }

    expect(caught).toBeInstanceOf(AggregateError);
    expect(caught.errors).toEqual([connectionError, disconnectError]);
    expect(disconnect).toHaveBeenCalledOnce();
  });

  it('preserves a listen error and attempts database cleanup', async () => {
    const listenError = new Error('port unavailable');
    const server = new EventEmitter();
    const cleanupOrder = [];
    server.listen = () => {
      queueMicrotask(() => server.emit('error', listenError));
      return server;
    };
    server.close = vi.fn((callback) => {
      cleanupOrder.push('server');
      callback();
    });
    const disconnect = vi.fn(async () => cleanupOrder.push('database'));

    await expect(startServer({
      config: { port: 3000, clientOrigin: 'http://localhost:5173' },
      connect: async () => {},
      disconnect,
      serverApp: server
    })).rejects.toBe(listenError);

    expect(server.close).toHaveBeenCalledOnce();
    expect(disconnect).toHaveBeenCalledOnce();
    expect(cleanupOrder).toEqual(['server', 'database']);
  });

  it('preserves a listen error and both cleanup failures', async () => {
    const listenError = new Error('port unavailable');
    const serverCloseError = new Error('server close failed');
    const databaseCloseError = new Error('database close failed');
    const server = new EventEmitter();
    server.listen = () => {
      queueMicrotask(() => server.emit('error', listenError));
      return server;
    };
    server.close = (callback) => callback(serverCloseError);
    const disconnect = vi.fn(async () => {
      throw databaseCloseError;
    });

    let caught;
    try {
      await startServer({
        config: { port: 3000, clientOrigin: 'http://localhost:5173' },
        connect: async () => {},
        disconnect,
        serverApp: server
      });
    } catch (error) {
      caught = error;
    }

    expect(caught).toBeInstanceOf(AggregateError);
    expect(caught.errors).toEqual([listenError, serverCloseError, databaseCloseError]);
  });

  it('surfaces a database connection failure without contacting a remote host', async () => {
    await expect(connectDatabase({
      environment: 'test',
      mongoUri: 'mongodb://127.0.0.1:1/issuedesk_test?replicaSet=rs0'
    }, { serverSelectionTimeoutMS: 100 })).rejects.toMatchObject({
      code: 'MONGODB_CONNECTION_FAILED'
    });
  });

  it('preserves both server-close and database-disconnect errors', async () => {
    const closeError = new Error('close failed');
    const disconnectError = new Error('disconnect failed');
    const server = { close: (callback) => callback(closeError) };
    const disconnect = vi.fn(async () => {
      throw disconnectError;
    });

    let caught;
    try {
      await shutdownServer(server, disconnect);
    } catch (error) {
      caught = error;
    }

    expect(caught).toBeInstanceOf(AggregateError);
    expect(caught.errors).toEqual([closeError, disconnectError]);
    expect(disconnect).toHaveBeenCalledOnce();
  });

  it('disconnects the database after a successful server close without forcing process exit', async () => {
    const server = { close: (callback) => callback() };
    const disconnect = vi.fn(async () => {});

    await expect(shutdownServer(server, disconnect)).resolves.toBeUndefined();
    expect(disconnect).toHaveBeenCalledOnce();
  });
});
