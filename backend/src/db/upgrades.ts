import sql from './database';
import { syncTeamData } from './syncTeams';
import { syncMatchData } from './syncMatches';

/**
 * Additive schema changes that newer code depends on.
 *
 * Vercel never runs `initSchema()` (only local startup and `npm run migrate`
 * do), so code that needs a new column cannot assume someone migrated first.
 * Each instance applies these idempotent statements once, before its first
 * query that relies on them.
 */
let applied: Promise<void> | null = null;

export function ensureSchemaUpgrades(): Promise<void> {
  applied ??= runUpgrades().catch((err) => {
    applied = null; // try again on the next request
    throw err;
  });
  return applied;
}

async function runUpgrades(): Promise<void> {
  // Session revocation: tokens carry the version they were issued with; bumping
  // it ("sign out everywhere", password change) invalidates all older tokens.
  await sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS token_version INTEGER NOT NULL DEFAULT 0`;

  // Trip length chosen by the user. Trips made before this were all two days
  // long, so they keep 2; new trips default to 5 days, 4 nights.
  await sql`ALTER TABLE itineraries ADD COLUMN IF NOT EXISTS duration_days SMALLINT NOT NULL DEFAULT 2`;
  await sql`ALTER TABLE itineraries ALTER COLUMN duration_days SET DEFAULT 5`;
  await sql`
    DO $$ BEGIN
      IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'itineraries_duration_days_range') THEN
        ALTER TABLE itineraries ADD CONSTRAINT itineraries_duration_days_range CHECK (duration_days BETWEEN 1 AND 14);
      END IF;
    END $$
  `;
  // Which day of the trip the match is on (visit_date is the match date).
  // Every trip so far started on match day.
  await sql`ALTER TABLE itineraries ADD COLUMN IF NOT EXISTS match_day SMALLINT NOT NULL DEFAULT 1`;
  await sql`
    DO $$ BEGIN
      IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'itineraries_match_day_range') THEN
        ALTER TABLE itineraries ADD CONSTRAINT itineraries_match_day_range CHECK (match_day BETWEEN 1 AND duration_days);
      END IF;
    END $$
  `;
  // Stops were limited to days 1 and 2 by an unnamed check; allow every day of a trip.
  await sql`ALTER TABLE itinerary_stops DROP CONSTRAINT IF EXISTS itinerary_stops_day_check`;
  await sql`
    DO $$ BEGIN
      IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'itinerary_stops_day_range') THEN
        ALTER TABLE itinerary_stops ADD CONSTRAINT itinerary_stops_day_range CHECK (day BETWEEN 1 AND 14);
      END IF;
    END $$
  `;

  // Season data: inactive teams, rosters, and the data version they were synced at.
  await sql`ALTER TABLE teams ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT true`;
  await sql`ALTER TABLE teams ADD COLUMN IF NOT EXISTS roster_source_url TEXT`;
  await sql`ALTER TABLE teams ADD COLUMN IF NOT EXISTS roster_updated_on DATE`;
  await sql`
    CREATE TABLE IF NOT EXISTS players (
      id          SERIAL PRIMARY KEY,
      team_id     INTEGER  NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
      number      SMALLINT,
      name        TEXT     NOT NULL,
      local_name  TEXT,
      position    TEXT CHECK (position IN ('S','OH','OP','MB','L')),
      nationality TEXT,
      sort_order  SMALLINT NOT NULL DEFAULT 0,
      UNIQUE(team_id, name)
    )
  `;
  await sql`CREATE TABLE IF NOT EXISTS app_meta (key TEXT PRIMARY KEY, value TEXT NOT NULL)`;

  // League schedules (data/matches.ts).
  await sql`
    CREATE TABLE IF NOT EXISTS matches (
      id             SERIAL PRIMARY KEY,
      league         TEXT     NOT NULL,
      round          SMALLINT NOT NULL,
      match_date     DATE     NOT NULL,
      start_time     TEXT CHECK (start_time ~ '^[0-9]{2}:[0-9]{2}$'),
      date_confirmed BOOLEAN  NOT NULL DEFAULT true,
      home_team_id   INTEGER  NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
      away_team_id   INTEGER  NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
      venue          TEXT,
      home_sets      SMALLINT,
      away_sets      SMALLINT,
      UNIQUE(home_team_id, away_team_id, match_date)
    )
  `;
  await sql`CREATE INDEX IF NOT EXISTS idx_matches_home ON matches(home_team_id, match_date)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_matches_away ON matches(away_team_id, match_date)`;

  // Teams and rosters of the current season (data/teams.ts, data/rosters.ts):
  // applied once per data version, so production picks them up after a deploy.
  // A failure here only leaves last season's data in place: it must not take
  // sign-in and the rest of the API down with it. The next instance retries.
  try {
    await syncTeamData();
  } catch (err) {
    console.error('Team data sync failed; serving the existing team data.', err);
    return; // matches refer to teams by name: wait until the teams are in place
  }
  try {
    await syncMatchData();
  } catch (err) {
    console.error('Match schedule sync failed; serving the existing schedule.', err);
  }
}
