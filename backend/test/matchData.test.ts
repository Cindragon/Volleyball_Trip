import { describe, it, expect, vi } from 'vitest';

// syncMatches imports the database client; these tests only build statements.
vi.mock('../src/db/database', () => ({ default: vi.fn() }));

import { parseMatch, matchSyncStatements } from '../src/db/syncMatches';
import { SCHEDULES, MATCH_DATA_VERSION } from '../src/db/data/matches';
import { TEAMS } from '../src/db/data/teams';

describe('parseMatch', () => {
  it('reads every field', () => {
    expect(parseMatch('12|2026-12-26|18:00|Sir Susa Scai Perugia|Itas Trentino|Pala Barton Energy|3-1')).toEqual({
      round: 12, date: '2026-12-26', time: '18:00', home: 'Sir Susa Scai Perugia', away: 'Itas Trentino',
      venue: 'Pala Barton Energy', home_sets: 3, away_sets: 1, date_confirmed: true,
    });
  });

  it('allows an open time, the home arena and a date to be confirmed', () => {
    expect(parseMatch('20|2027-02-21|18:00|A|B|||tbc')).toMatchObject({ venue: null, home_sets: null, date_confirmed: false });
    expect(parseMatch('3|2026-10-17||A|B')).toMatchObject({ time: null });
  });

  it('rejects malformed lines', () => {
    expect(() => parseMatch('x|2026-10-17||A|B')).toThrow(/round/);
    expect(() => parseMatch('1|2026-13-45||A|B')).toThrow(/date/);
    expect(() => parseMatch('1|2026-10-17|25:00|A|B')).toThrow(/time/);
    expect(() => parseMatch('1|2026-10-17||A|A')).toThrow(/teams/);
    expect(() => parseMatch('1|2026-10-17||A|B||3-5')).toThrow(/score/);
    expect(() => parseMatch('1|2026-10-17||A|B|||late')).toThrow(/flag/);
  });
});

describe('season schedules', () => {
  const teamsOf = (league: string) => new Set(TEAMS.filter(t => t.league === league).map(t => t.name));

  it('covers every league, naming only its own teams', () => {
    expect(Object.keys(SCHEDULES).sort()).toEqual(['Efeler Ligi', 'PlusLiga', 'SV.League', 'SuperLega']);
    for (const [league, s] of Object.entries(SCHEDULES)) {
      const teams = teamsOf(league);
      expect(s.source_url).toMatch(/^https:\/\//);
      expect(() => new Intl.DateTimeFormat('en', { timeZone: s.timezone })).not.toThrow();
      for (const m of s.matches.map(parseMatch)) {
        expect(teams.has(m.home), `${league}: ${m.home}`).toBe(true);
        expect(teams.has(m.away), `${league}: ${m.away}`).toBe(true);
      }
    }
  });

  it('has the full double round robin where the league has published it', () => {
    // n teams play each other home and away: n * (n - 1) matches, n - 1 at home each.
    for (const [league, n] of [['SuperLega', 12], ['PlusLiga', 14], ['SV.League', 12]] as const) {
      const matches = SCHEDULES[league].matches.map(parseMatch);
      const perPair = league === 'SV.League' ? 2 : 1; // SV.League plays each home series twice
      expect(matches.length, league).toBe(n * (n - 1) * perPair);
      const pairs = new Set(matches.map(m => `${m.home}>${m.away}>${m.date}`));
      expect(pairs.size, league).toBe(matches.length);
    }
  });

  it('has whole rounds of the Efeler Ligi, with a score for every match before the capture date', () => {
    const { matches: lines, as_of } = SCHEDULES['Efeler Ligi'];
    const matches = lines.map(parseMatch);
    const rounds = new Map<number, string[]>();
    for (const m of matches) rounds.set(m.round, [...(rounds.get(m.round) ?? []), m.home, m.away]);
    expect([...rounds.keys()].sort((a, b) => a - b)).toEqual(Array.from({ length: rounds.size }, (_, i) => i + 1));
    for (const [round, teams] of rounds) {
      expect(teams.length, `round ${round}`).toBe(14);
      expect(new Set(teams).size, `round ${round}`).toBe(14); // each team plays once
    }
    expect(new Set(matches.map(m => `${m.home}>${m.away}`)).size).toBe(matches.length);
    for (const m of matches) {
      expect(m.home_sets !== null, `${m.date} ${m.home}`).toBe(m.date < as_of);
      if (m.home_sets === null) expect(m.time, `${m.date} ${m.home}`).not.toBeNull();
    }
  });

  it('records each capture date and the data version', () => {
    for (const [league, s] of Object.entries(SCHEDULES)) expect(s.as_of, league).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(MATCH_DATA_VERSION).toBeTruthy();
  });
});

describe('matchSyncStatements', () => {
  const statements = matchSyncStatements();

  it('replaces the table, inserts every match, and records the version last', () => {
    expect(statements[0][0]).toBe('DELETE FROM matches');
    const total = Object.values(SCHEDULES).reduce((n, s) => n + s.matches.length, 0);
    expect((statements[1][1][0] as string[]).length).toBe(total);
    expect(statements.at(-1)![1]).toEqual(['match_data_version', MATCH_DATA_VERSION]);
  });
});
