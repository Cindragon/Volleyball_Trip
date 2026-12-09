import dotenv from 'dotenv';
dotenv.config({ quiet: true });

import sql from './database';
import { ensureRateLimitTable } from '../middleware/postgresRateLimitStore';
import { assertNotProductionDatabase, reportStartupError } from './environmentGuard';

export async function initSchema(): Promise<void> {
  await sql`
    CREATE TABLE IF NOT EXISTS users (
      id            SERIAL PRIMARY KEY,
      username      TEXT    NOT NULL UNIQUE,
      email         TEXT    NOT NULL UNIQUE,
      password_hash TEXT    NOT NULL,
      is_admin      BOOLEAN NOT NULL DEFAULT false,
      is_active     BOOLEAN NOT NULL DEFAULT true,
      created_at    TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS teams (
      id            SERIAL PRIMARY KEY,
      name          TEXT NOT NULL,
      short_name    TEXT NOT NULL,
      league        TEXT NOT NULL,
      country       TEXT NOT NULL,
      city          TEXT NOT NULL,
      arena_name    TEXT NOT NULL,
      lat           DOUBLE PRECISION NOT NULL,
      lng           DOUBLE PRECISION NOT NULL,
      logo_url      TEXT,
      primary_color TEXT DEFAULT '#1976d2',
      website_url   TEXT,
      -- false for teams no longer in their league (kept: trips reference them)
      is_active     BOOLEAN NOT NULL DEFAULT true,
      roster_source_url TEXT,
      roster_updated_on DATE,
      UNIQUE(name, league)
    )
  `;

  await sql`CREATE INDEX IF NOT EXISTS idx_teams_name_league ON teams(name, league)`;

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

  await sql`
    CREATE TABLE IF NOT EXISTS itineraries (
      id          SERIAL PRIMARY KEY,
      user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      team_id     INTEGER NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
      title       TEXT    NOT NULL,
      visit_date  TEXT    NOT NULL,
      duration_days SMALLINT NOT NULL DEFAULT 5
                    CONSTRAINT itineraries_duration_days_range CHECK (duration_days BETWEEN 1 AND 14),
      match_day   SMALLINT NOT NULL DEFAULT 1,
      CONSTRAINT itineraries_match_day_range CHECK (match_day BETWEEN 1 AND duration_days),
      notes       TEXT,
      created_at  TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at  TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS itinerary_stops (
      id              SERIAL PRIMARY KEY,
      itinerary_id    INTEGER NOT NULL REFERENCES itineraries(id) ON DELETE CASCADE,
      place_id        TEXT,
      name            TEXT NOT NULL,
      address         TEXT,
      lat             DOUBLE PRECISION NOT NULL,
      lng             DOUBLE PRECISION NOT NULL,
      category        TEXT     NOT NULL DEFAULT 'attraction',
      day             SMALLINT NOT NULL DEFAULT 1
                      CONSTRAINT itinerary_stops_day_range CHECK (day BETWEEN 1 AND 14),
      order_index     SMALLINT NOT NULL DEFAULT 0,
      notes           TEXT,
      photo_reference TEXT
    )
  `;

  // Postgres does not index foreign keys automatically. These cover the hot
  // paths: "my trips" (by user, newest first), loading a trip's stops in
  // display order, and the cascades when a team or trip is deleted.
  await sql`CREATE INDEX IF NOT EXISTS idx_itineraries_user_date ON itineraries(user_id, visit_date DESC)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_itineraries_team ON itineraries(team_id)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_stops_itinerary_order ON itinerary_stops(itinerary_id, day, order_index, id)`;

  await sql`
    CREATE TABLE IF NOT EXISTS admin_places (
      id         SERIAL PRIMARY KEY,
      city       TEXT NOT NULL,
      name       TEXT NOT NULL,
      address    TEXT,
      lat        DOUBLE PRECISION NOT NULL,
      lng        DOUBLE PRECISION NOT NULL,
      category   TEXT NOT NULL CHECK (category IN ('tourist_attraction','restaurant','lodging','museum')),
      rating     REAL NOT NULL DEFAULT 4.5,
      created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `;

  await sql`CREATE INDEX IF NOT EXISTS idx_admin_places_city ON admin_places(city)`;

  // Shared rate-limit counters (see middleware/postgresRateLimitStore.ts).
  await ensureRateLimitTable();

  console.log('Database schema initialized.');
}

// Allow running directly: tsx src/db/schema.ts
if (require.main === module) {
  assertNotProductionDatabase('npm run migrate')
    .then(initSchema)
    .catch(reportStartupError);
}
