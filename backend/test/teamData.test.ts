import { describe, it, expect, vi } from 'vitest';

// syncTeams imports the database client; these tests only build statements.
vi.mock('../src/db/database', () => ({ default: vi.fn() }));

import { parsePlayer, teamSyncStatements, POSITIONS } from '../src/db/syncTeams';
import { TEAMS, RETIRED_TEAMS, TEAM_DATA_VERSION } from '../src/db/data/teams';
import { ROSTERS, ROSTERS_AS_OF } from '../src/db/data/rosters';

describe('parsePlayer', () => {
  it('reads every field', () => {
    expect(parsePlayer('11|Nishida Yuji|OP||西田 有志')).toEqual({
      number: 11, name: 'Nishida Yuji', local_name: '西田 有志', position: 'OP', nationality: null,
    });
    expect(parsePlayer('6|Simone Giannelli|S|ITA')).toEqual({
      number: 6, name: 'Simone Giannelli', local_name: null, position: 'S', nationality: 'ITA',
    });
  });

  it('allows unknown number and position', () => {
    expect(parsePlayer('|Someone')).toMatchObject({ number: null, name: 'Someone', position: null });
  });

  it('rejects malformed lines', () => {
    expect(() => parsePlayer('5||S')).toThrow(/without a name/);
    expect(() => parsePlayer('x|Name|S')).toThrow(/shirt number/);
    expect(() => parsePlayer('5|Name|XX')).toThrow(/position/);
  });
});

describe('season team data', () => {
  it('has 12 + 12 + 14 + 14 teams', () => {
    const count = (league: string) => TEAMS.filter(t => t.league === league).length;
    expect([count('SuperLega'), count('SV.League'), count('PlusLiga'), count('Efeler Ligi')]).toEqual([12, 12, 14, 14]);
  });

  it('has unique team names and never lists a retired team as active', () => {
    const names = TEAMS.map(t => `${t.league}/${t.name}`);
    expect(new Set(names).size).toBe(names.length);
    for (const r of RETIRED_TEAMS) expect(names).not.toContain(`${r.league}/${r.name}`);
  });

  it('keys every roster by a team in the list, with parseable, unique players', () => {
    const teamNames = new Set(TEAMS.map(t => t.name));
    for (const [team, roster] of Object.entries(ROSTERS)) {
      expect(teamNames.has(team), team).toBe(true);
      expect(roster.source_url).toMatch(/^https:\/\//);
      const players = roster.players.map(parsePlayer);
      expect(new Set(players.map(p => p.name)).size, team).toBe(players.length);
      for (const p of players) if (p.position) expect(POSITIONS).toContain(p.position);
    }
  });

  it('uses valid dates and coordinates', () => {
    expect(ROSTERS_AS_OF).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(TEAM_DATA_VERSION).toBeTruthy();
    for (const t of TEAMS) {
      expect(Math.abs(t.lat), t.name).toBeLessThanOrEqual(90);
      expect(Math.abs(t.lng), t.name).toBeLessThanOrEqual(180);
    }
  });
});

describe('teamSyncStatements', () => {
  const statements = teamSyncStatements();

  it('renames teams before upserting them, so trips keep their team', () => {
    const rename = statements.findIndex(([text, p]) => text.includes('UPDATE teams SET name') && p[0] === "Acqua Sant'Anna Cuneo");
    const upsert = statements.findIndex(([text, p]) => text.includes('INSERT INTO teams') && p[0] === "Acqua Sant'Anna Cuneo");
    expect(rename).toBeGreaterThanOrEqual(0);
    expect(statements[rename][1][2]).toEqual(['MA Acqua S.Bernardo Cuneo']);
    expect(upsert).toBeGreaterThan(rename);
  });

  it('marks retired teams inactive instead of deleting them', () => {
    expect(statements.some(([text]) => /DELETE FROM teams/.test(text))).toBe(false);
    const retire = statements.find(([text]) => text.includes('is_active = false') && text.includes('unnest'));
    expect(retire?.[1][0]).toEqual(RETIRED_TEAMS.map(t => t.name));
  });

  it('inserts every roster player once and records the data version last', () => {
    const insert = statements.find(([text]) => text.includes('INSERT INTO players'))!;
    const total = Object.values(ROSTERS).reduce((n, r) => n + r.players.length, 0);
    expect((insert[1][0] as string[]).length).toBe(total);
    expect(statements.at(-1)![1]).toEqual(['team_data_version', TEAM_DATA_VERSION]);
  });
});
