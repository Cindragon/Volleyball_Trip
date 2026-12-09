import sql from './database';
import { TEAMS, RETIRED_TEAMS, TEAM_DATA_VERSION } from './data/teams';
import { ROSTERS, ROSTERS_AS_OF } from './data/rosters';

/** A parameterised statement: query text with $1… placeholders, and its values. */
export type Statement = [text: string, params: unknown[]];

export const TEAM_DATA_VERSION_KEY = 'team_data_version';

export const POSITIONS = ['S', 'OH', 'OP', 'MB', 'L'] as const;
export type Position = (typeof POSITIONS)[number];

export interface PlayerRow {
  number: number | null;
  name: string;
  local_name: string | null;
  position: Position | null;
  nationality: string | null;
}

/** Parses a roster line "number|name|position|nationality|local name". */
export function parsePlayer(line: string): PlayerRow {
  const [number = '', name = '', position = '', nationality = '', localName = ''] =
    line.split('|').map(f => f.trim());
  if (!name) throw new Error(`Roster line without a name: "${line}"`);
  if (number && !/^\d{1,3}$/.test(number)) throw new Error(`Bad shirt number in "${line}"`);
  if (position && !(POSITIONS as readonly string[]).includes(position)) {
    throw new Error(`Unknown position in "${line}"`);
  }
  return {
    number: number ? Number(number) : null,
    name,
    local_name: localName || null,
    position: (position || null) as Position | null,
    nationality: nationality || null,
  };
}

/**
 * Every statement that brings the teams and players tables in line with
 * data/teams.ts and data/rosters.ts. They are idempotent, so running them
 * twice (or from two instances at once) gives the same result.
 */
export function teamSyncStatements(): Statement[] {
  const statements: Statement[] = [];

  for (const t of TEAMS) {
    const former = t.formerNames ?? [];
    if (former.length > 0) {
      // Rename in place so existing trips keep their team.
      statements.push([
        `UPDATE teams SET name = $1
         WHERE league = $2 AND name = ANY($3::text[])
           AND NOT EXISTS (SELECT 1 FROM teams WHERE name = $1 AND league = $2)`,
        [t.name, t.league, former],
      ]);
    }
    const roster = ROSTERS[t.name];
    statements.push([
      `INSERT INTO teams
         (name, short_name, league, country, city, arena_name, lat, lng, primary_color, website_url,
          is_active, roster_source_url, roster_updated_on)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, true, $11, $12)
       ON CONFLICT (name, league) DO UPDATE SET
         short_name = EXCLUDED.short_name, country = EXCLUDED.country, city = EXCLUDED.city,
         arena_name = EXCLUDED.arena_name, lat = EXCLUDED.lat, lng = EXCLUDED.lng,
         primary_color = EXCLUDED.primary_color,
         website_url = COALESCE(EXCLUDED.website_url, teams.website_url),
         is_active = true,
         roster_source_url = EXCLUDED.roster_source_url,
         roster_updated_on = EXCLUDED.roster_updated_on`,
      [
        t.name, t.short_name, t.league, t.country, t.city, t.arena_name, t.lat, t.lng,
        t.primary_color, t.website_url ?? null,
        roster?.source_url ?? null, roster ? ROSTERS_AS_OF : null,
      ],
    ]);
    if (former.length > 0) {
      // Both names already existed (e.g. a dev database seeded twice): hide the old row.
      statements.push([
        `UPDATE teams SET is_active = false WHERE league = $1 AND name = ANY($2::text[])`,
        [t.league, former],
      ]);
    }
  }

  statements.push([
    `UPDATE teams SET is_active = false
     WHERE (name, league) IN (SELECT * FROM unnest($1::text[], $2::text[]))`,
    [RETIRED_TEAMS.map(t => t.name), RETIRED_TEAMS.map(t => t.league)],
  ]);

  // Replace every listed team's roster; a team without one ends up with none.
  statements.push([
    `DELETE FROM players WHERE team_id IN (
       SELECT id FROM teams WHERE (name, league) IN (SELECT * FROM unnest($1::text[], $2::text[])))`,
    [TEAMS.map(t => t.name), TEAMS.map(t => t.league)],
  ]);

  const cols = {
    team: [] as string[], league: [] as string[], number: [] as (number | null)[], name: [] as string[],
    local: [] as (string | null)[], position: [] as (string | null)[], nat: [] as (string | null)[],
    order: [] as number[],
  };
  for (const t of TEAMS) {
    ROSTERS[t.name]?.players.forEach((line, i) => {
      const p = parsePlayer(line);
      cols.team.push(t.name); cols.league.push(t.league); cols.number.push(p.number);
      cols.name.push(p.name); cols.local.push(p.local_name); cols.position.push(p.position);
      cols.nat.push(p.nationality); cols.order.push(i);
    });
  }
  statements.push([
    `INSERT INTO players (team_id, number, name, local_name, position, nationality, sort_order)
     SELECT t.id, p.number, p.name, p.local_name, p.position, p.nationality, p.sort_order
     FROM unnest($1::text[], $2::text[], $3::smallint[], $4::text[], $5::text[], $6::text[], $7::text[], $8::smallint[])
       AS p(team_name, league, number, name, local_name, position, nationality, sort_order)
     JOIN teams t ON t.name = p.team_name AND t.league = p.league
     ON CONFLICT (team_id, name) DO NOTHING`,
    [cols.team, cols.league, cols.number, cols.name, cols.local, cols.position, cols.nat, cols.order],
  ]);

  statements.push([
    `INSERT INTO app_meta (key, value) VALUES ($1, $2)
     ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`,
    [TEAM_DATA_VERSION_KEY, TEAM_DATA_VERSION],
  ]);
  return statements;
}

/**
 * Applies the season's team data in one transaction, unless this database is
 * already at TEAM_DATA_VERSION. Returns whether it ran.
 */
export async function syncTeamData(): Promise<boolean> {
  const [row] = await sql`SELECT value FROM app_meta WHERE key = ${TEAM_DATA_VERSION_KEY}`;
  if (row?.value === TEAM_DATA_VERSION) return false;
  await sql.transaction(teamSyncStatements().map(([text, params]) => sql.query(text, params)));
  return true;
}
