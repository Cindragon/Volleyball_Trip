import { describe, it, expect } from 'vitest';
import { formatMatchDate, matchTripTitle, splitMatches, teamScore, todayIn } from './matches';
import type { Match } from '../types';

const match = (m: Partial<Match>): Match => ({
  id: 1, round: 1, match_date: '2026-12-26', start_time: '18:00', date_confirmed: true, is_home: true,
  opponent_id: 2, opponent_name: 'Itas Trentino', opponent_short_name: 'Trentino', venue: null,
  home_sets: null, away_sets: null, ...m,
});

describe('todayIn', () => {
  it("uses the league's own calendar day", () => {
    const now = new Date('2026-12-09T23:30:00Z');
    expect(todayIn('Europe/Rome', now)).toBe('2026-12-10');
    expect(todayIn('Asia/Tokyo', now)).toBe('2026-12-10');
    expect(todayIn('UTC', now)).toBe('2026-12-09');
  });
});

describe('splitMatches', () => {
  it('lists unplayed matches from today on as upcoming, the rest as past, latest first', () => {
    const played = match({ id: 1, match_date: '2026-12-01', home_sets: 3, away_sets: 0 });
    const missingScore = match({ id: 2, match_date: '2026-12-05' });
    const today = match({ id: 3, match_date: '2026-12-09' });
    const later = match({ id: 4, match_date: '2027-01-10' });
    const { upcoming, past } = splitMatches([played, missingScore, today, later], '2026-12-09');
    expect(upcoming.map(m => m.id)).toEqual([3, 4]);
    expect(past.map(m => m.id)).toEqual([2, 1]);
  });
});

describe('teamScore', () => {
  it("reads sets from the team's side", () => {
    expect(teamScore(match({ is_home: true, home_sets: 3, away_sets: 1 }))).toEqual({ won: 3, lost: 1 });
    expect(teamScore(match({ is_home: false, home_sets: 3, away_sets: 1 }))).toEqual({ won: 1, lost: 3 });
    expect(teamScore(match({}))).toBeNull();
  });
});

describe('formatting', () => {
  it('formats the calendar date without shifting it', () => {
    expect(formatMatchDate('2026-12-26')).toBe('Sat, Dec 26');
  });
  it('names a trip after the match', () => {
    expect(matchTripTitle('Perugia', match({}))).toBe('Perugia vs Trentino');
  });
});
