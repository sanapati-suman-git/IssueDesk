import mongoose from 'mongoose';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { withTransaction } from '../config/database.js';

afterEach(() => {
  vi.restoreAllMocks();
});

function mockSession({ operationError, cleanupError } = {}) {
  const session = {
    withTransaction: vi.fn(async (callback) => {
      await callback();
    }),
    endSession: vi.fn(async () => {
      if (cleanupError) {
        throw cleanupError;
      }
    })
  };
  vi.spyOn(mongoose, 'startSession').mockResolvedValue(session);

  const operation = vi.fn(async () => {
    if (operationError) {
      throw operationError;
    }
    return 'transaction-result';
  });

  return { session, operation };
}

describe('transaction cleanup', () => {
  it('preserves an operation failure when session cleanup succeeds', async () => {
    const operationError = new Error('transaction operation failed');
    const { session, operation } = mockSession({ operationError });

    await expect(withTransaction(operation)).rejects.toBe(operationError);
    expect(session.endSession).toHaveBeenCalledOnce();
  });

  it('preserves a cleanup failure after a successful operation', async () => {
    const cleanupError = new Error('session cleanup failed');
    const { session, operation } = mockSession({ cleanupError });

    await expect(withTransaction(operation)).rejects.toBe(cleanupError);
    expect(session.endSession).toHaveBeenCalledOnce();
  });

  it('retains both operation and cleanup failures', async () => {
    const operationError = new Error('transaction operation failed');
    const cleanupError = new Error('session cleanup failed');
    const { session, operation } = mockSession({ operationError, cleanupError });

    let caught;
    try {
      await withTransaction(operation);
    } catch (error) {
      caught = error;
    }

    expect(caught).toBeInstanceOf(AggregateError);
    expect(caught.errors).toEqual([operationError, cleanupError]);
    expect(session.endSession).toHaveBeenCalledOnce();
  });
});
