import type { Match } from '../types';

/** Today's date (YYYY-MM-DD) in a time zone, so "upcoming" follows the league's own calendar. */
export function todayIn(timeZone: string, now: Date = new Date()): string {
  // en-CA formats dates as YYYY-MM-DD.
  return new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}

/**
 * Splits a team's matches into those still to come (soonest first) and those
 * played or already past (latest first). A past match without a score is a
 * result the snapshot doesn't have yet, not an upcoming match.
 */
export function splitMatches(matches: Match[], today: string): { upcoming: Match[]; past: Match[] } {
  const upcoming = matches.filter(m => m.home_sets === null && m.match_date >= today);
  const past = matches.filter(m => !upcoming.includes(m)).reverse();
  return { upcoming, past };
}

/** "Sat, Dec 26" for a YYYY-MM-DD date, read as a calendar date (no time zone shift). */
export function formatMatchDate(ymd: string): string {
  const [y, m, d] = ymd.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-US', {
    weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC',
  });
}

/** Sets won and lost from the team's side, or null before the match is played. */
export function teamScore(m: Match): { won: number; lost: number } | null {
  if (m.home_sets === null || m.away_sets === null) return null;
  return m.is_home ? { won: m.home_sets, lost: m.away_sets } : { won: m.away_sets, lost: m.home_sets };
}

/** A short trip title for going to see this match. */
export function matchTripTitle(teamShortName: string, m: Match): string {
  return `${teamShortName} vs ${m.opponent_short_name}`;
}
