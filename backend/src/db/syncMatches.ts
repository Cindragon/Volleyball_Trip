import sql from './database';
import { SCHEDULES, MATCH_DATA_VERSION } from './data/matches';
import type { Statement } from './syncTeams';

export const MATCH_DATA_VERSION_KEY = 'match_data_version';

export interface MatchRow {
  round: number;
  date: string;
  time: string | null;
  home: string;
  away: string;
  venue: string | null;
  home_sets: number | null;
  away_sets: number | null;
  date_confirmed: boolean;
}

/** Parses a schedule line "round|date|time|home|away|venue|score|flag". */
export function parseMatch(line: string): MatchRow {
  const [round = '', date = '', time = '', home = '', away = '', venue = '', score = '', flag = ''] =
    line.split('|').map(f => f.trim());
  if (!/^\d{1,2}$/.test(round)) throw new Error(`Bad round in "${line}"`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date))) {
    throw new Error(`Bad date in "${line}"`);
  }
  if (time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) throw new Error(`Bad time in "${line}"`);
  if (!home || !away || home === away) throw new Error(`Bad teams in "${line}"`);
  const sets = score.match(/^([0-3])-([0-3])$/);
  if (score && !sets) throw new Error(`Bad score in "${line}"`);
  if (flag && flag !== 'tbc') throw new Error(`Unknown flag in "${line}"`);
  return {
    round: Number(round),
    date,
    time: time || null,
    home,
    away,
    venue: venue || null,
    home_sets: sets ? Number(sets[1]) : null,
    away_sets: sets ? Number(sets[2]) : null,
    date_confirmed: flag !== 'tbc',
  };
}

/**
 * Replaces the whole matches table with data/matches.ts. Teams are matched by
 * name within the league, so the team sync must have run first.
 */
export function matchSyncStatements(): Statement[] {
  const c = {
    league: [] as string[], round: [] as number[], date: [] as string[], time: [] as (string | null)[],
    confirmed: [] as boolean[], home: [] as string[], away: [] as string[], venue: [] as (string | null)[],
    hs: [] as (number | null)[], as: [] as (number | null)[],
  };
  for (const [league, schedule] of Object.entries(SCHEDULES)) {
    for (const line of schedule.matches) {
      const m = parseMatch(line);
      c.league.push(league); c.round.push(m.round); c.date.push(m.date); c.time.push(m.time);
      c.confirmed.push(m.date_confirmed); c.home.push(m.home); c.away.push(m.away);
      c.venue.push(m.venue); c.hs.push(m.home_sets); c.as.push(m.away_sets);
    }
  }
  return [
    ['DELETE FROM matches', []],
    [
      `INSERT INTO matches
         (league, round, match_date, start_time, date_confirmed, home_team_id, away_team_id, venue, home_sets, away_sets)
       SELECT m.league, m.round, m.match_date, m.start_time, m.date_confirmed, h.id, a.id, m.venue, m.home_sets, m.away_sets
       FROM unnest($1::text[], $2::smallint[], $3::date[], $4::text[], $5::boolean[], $6::text[], $7::text[],
                   $8::text[], $9::smallint[], $10::smallint[])
         AS m(league, round, match_date, start_time, date_confirmed, home, away, venue, home_sets, away_sets)
       JOIN teams h ON h.name = m.home AND h.league = m.league
       JOIN teams a ON a.name = m.away AND a.league = m.league
       ON CONFLICT (home_team_id, away_team_id, match_date) DO NOTHING`,
      [c.league, c.round, c.date, c.time, c.confirmed, c.home, c.away, c.venue, c.hs, c.as],
    ],
    [
      `INSERT INTO app_meta (key, value) VALUES ($1, $2)
       ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`,
      [MATCH_DATA_VERSION_KEY, MATCH_DATA_VERSION],
    ],
  ];
}

/** Applies data/matches.ts in one transaction unless already at MATCH_DATA_VERSION. */
export async function syncMatchData(): Promise<boolean> {
  const [row] = await sql`SELECT value FROM app_meta WHERE key = ${MATCH_DATA_VERSION_KEY}`;
  if (row?.value === MATCH_DATA_VERSION) return false;
  await sql.transaction(matchSyncStatements().map(([text, params]) => sql.query(text, params)));
  return true;
}
