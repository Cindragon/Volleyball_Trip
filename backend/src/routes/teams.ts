import { Request, Response } from 'express';
import sql from '../db/database';
import { asyncRouter } from '../middleware/asyncRouter';
import { setCdnCache, TEAMS_CDN_SECONDS } from '../utils/cache';
import { ensureSchemaUpgrades } from '../db/upgrades';

const router = asyncRouter();

// Teams no longer in their league (is_active = false) are left out of the
// lists, but their own page still loads: trips planned earlier link to it.

// GET /api/teams?league=SuperLega&country=Italy
router.get('/', async (req: Request, res: Response): Promise<void> => {
  await ensureSchemaUpgrades();
  const { league, country } = req.query;
  const l = league as string | undefined;
  const c = country as string | undefined;

  const teams =
    l && c ? await sql`SELECT * FROM teams WHERE is_active AND league = ${l} AND country = ${c} ORDER BY country, league, name`
    : l      ? await sql`SELECT * FROM teams WHERE is_active AND league = ${l} ORDER BY country, league, name`
    : c      ? await sql`SELECT * FROM teams WHERE is_active AND country = ${c} ORDER BY country, league, name`
    :          await sql`SELECT * FROM teams WHERE is_active ORDER BY country, league, name`;

  setCdnCache(res, TEAMS_CDN_SECONDS);
  res.json({ teams });
});

// GET /api/teams/leagues  — distinct leagues grouped by country
router.get('/leagues', async (_req: Request, res: Response): Promise<void> => {
  await ensureSchemaUpgrades();
  const rows = await sql`
    SELECT DISTINCT country, league
    FROM teams
    WHERE is_active
    ORDER BY country, league
  `;

  const grouped: Record<string, string[]> = {};
  for (const row of rows) {
    const c = row.country as string;
    const l = row.league as string;
    if (!grouped[c]) grouped[c] = [];
    grouped[c].push(l);
  }

  setCdnCache(res, TEAMS_CDN_SECONDS);
  res.json({ leagues: grouped });
});

// GET /api/teams/:id  — the team and its roster (empty when none is known)
router.get('/:id', async (req: Request, res: Response): Promise<void> => {
  await ensureSchemaUpgrades();
  const [team] = await sql`SELECT * FROM teams WHERE id = ${req.params.id}`;

  if (!team) {
    res.status(404).json({ error: 'Team not found' });
    return;
  }
  const players = await sql`
    SELECT id, number, name, local_name, position, nationality
    FROM players WHERE team_id = ${team.id}
    ORDER BY sort_order, id
  `;
  setCdnCache(res, TEAMS_CDN_SECONDS);
  res.json({ team, players });
});

export default router;
