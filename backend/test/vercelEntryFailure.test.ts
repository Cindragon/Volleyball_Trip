import { describe, it, expect, vi } from 'vitest';

// A plain function returning a rejected promise (not vi.fn), so the handled
// rejection is never reported as unhandled.
const { app } = vi.hoisted(() => ({ app: vi.fn() }));
vi.mock('../src/db/environmentGuard', () => ({
  recordProductionDatabase: () => Promise.reject(new Error('db down')),
}));
vi.mock('../src/app', () => ({ default: app }));

import handler from '../api/index';
import type { Request, Response } from 'express';

describe('Vercel entry point when recording fails', () => {
  it('still serves the request', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    await handler({} as Request, {} as Response);
    expect(app).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenCalledWith(expect.stringContaining('production database marker'), expect.any(Error));
    error.mockRestore();
  });
});
