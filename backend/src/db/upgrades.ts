import sql from './database';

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
}
