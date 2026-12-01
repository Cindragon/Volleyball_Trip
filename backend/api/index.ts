import type { Request, Response } from 'express';
import app from '../src/app';
import { recordProductionDatabase } from '../src/db/environmentGuard';

/**
 * Vercel entry point. Before an instance serves its first request, the
 * production deployment records which database it uses, so local tooling can
 * refuse to touch it (see src/db/environmentGuard.ts). Awaiting it here, not
 * firing it in the background, keeps a frozen serverless instance from
 * dropping the write. Failures are logged and never block the request.
 */
let recorded: Promise<void> | null = null;

export default async function handler(req: Request, res: Response): Promise<void> {
  recorded ??= recordProductionDatabase().catch((err) => {
    console.error('Could not record the production database marker:', err);
  });
  await recorded;
  app(req, res);
}
