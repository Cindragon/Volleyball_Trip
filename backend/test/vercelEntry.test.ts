import { describe, it, expect, vi } from 'vitest';

const { record, app } = vi.hoisted(() => ({
  record: vi.fn(() => Promise.resolve()),
  app: vi.fn(),
}));
vi.mock('../src/db/environmentGuard', () => ({ recordProductionDatabase: record }));
vi.mock('../src/app', () => ({ default: app }));

import handler from '../api/index';
import type { Request, Response } from 'express';

const req = {} as Request;
const res = {} as Response;

describe('Vercel entry point', () => {
  it('records the production database once per instance, before serving', async () => {
    await handler(req, res);
    await handler(req, res);
    expect(record).toHaveBeenCalledTimes(1);
    expect(app).toHaveBeenCalledTimes(2);
  });
});
