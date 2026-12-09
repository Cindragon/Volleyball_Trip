import { describe, it, expect } from 'vitest';
import { googleFlightsUrl, teamFlightsUrl, addDays } from './googleFlights';
import { CITY_AIRPORTS, airportsForCity } from './airports';
// The backend's season data, as text: it is not part of the frontend build.
import seasonTeams from '../../../backend/src/db/data/teams.ts?raw';

const query = (url: string) => new URL(url).searchParams;

describe('googleFlightsUrl', () => {
  it('builds a round-trip search', () => {
    const url = googleFlightsUrl({ to: 'FCO', outbound: '2026-03-14', return: '2026-03-15' });
    expect(url.startsWith('https://www.google.com/travel/flights?')).toBe(true);
    expect(query(url).get('q')).toBe('Flights from TPE to FCO on 2026-03-14 through 2026-03-15');
    expect(query(url).get('curr')).toBe('TWD');
    expect(query(url).get('hl')).toBe('zh-TW');
  });

  it('builds a one-way search', () => {
    const url = googleFlightsUrl({ to: 'KTW', outbound: '2026-03-14' });
    expect(query(url).get('q')).toBe('Flights from TPE to KTW on 2026-03-14 one way');
  });

  it('builds a search without dates', () => {
    expect(query(googleFlightsUrl({ to: 'ESB' })).get('q')).toBe('Flights from TPE to ESB');
  });

  it('ignores a return date without an outbound date', () => {
    expect(query(googleFlightsUrl({ to: 'ESB', return: '2026-03-15' })).get('q')).toBe('Flights from TPE to ESB');
  });

  it('uses only the first code of a multi-airport city', () => {
    const url = googleFlightsUrl({ to: 'NRT,HND', from: 'TPE,TSA' });
    expect(query(url).get('q')).toBe('Flights from TPE to NRT');
  });

  it('accepts another origin and currency', () => {
    const url = googleFlightsUrl({ from: 'khh', to: 'KIX', currency: 'JPY' });
    expect(query(url).get('q')).toBe('Flights from KHH to KIX');
    expect(query(url).get('curr')).toBe('JPY');
  });

  it('encodes the query', () => {
    expect(googleFlightsUrl({ to: 'ESB' })).toContain('q=Flights+from+TPE+to+ESB');
  });
});

describe('addDays', () => {
  it.each([
    ['2026-03-14', '2026-03-15'],
    ['2026-02-28', '2026-03-01'],
    ['2028-02-28', '2028-02-29'],
    ['2026-12-31', '2027-01-01'],
    ['2026-03-14T00:00:00.000Z', '2026-03-15'],
  ])('%s + 1 day is %s', (date, next) => {
    expect(addDays(date, 1)).toBe(next);
  });
});

describe('teamFlightsUrl', () => {
  it('flies out on the first day of the trip and back on its last', () => {
    expect(query(teamFlightsUrl('Tokyo', { startDate: '2026-12-31', tripDays: 2 })!).get('q'))
      .toBe('Flights from TPE to NRT on 2026-12-31 through 2027-01-01');
    expect(query(teamFlightsUrl('Tokyo', { startDate: '2026-12-29', tripDays: 5 })!).get('q'))
      .toBe('Flights from TPE to NRT on 2026-12-29 through 2027-01-02');
  });

  it('returns the same day for a one-day trip', () => {
    expect(query(teamFlightsUrl('Osaka', { startDate: '2026-03-14', tripDays: 1 })!).get('q'))
      .toBe('Flights from TPE to KIX on 2026-03-14 through 2026-03-14');
  });

  it('has no dates without a visit date', () => {
    expect(query(teamFlightsUrl('Perugia')!).get('q')).toBe('Flights from TPE to PEG');
  });

  it('flies from the chosen origin', () => {
    expect(query(teamFlightsUrl('Perugia', { from: 'KHH' })!).get('q')).toBe('Flights from KHH to PEG');
  });

  it('is null for a city with no known airport', () => {
    expect(teamFlightsUrl('Atlantis', { startDate: '2026-03-14' })).toBeNull();
  });
});

describe('CITY_AIRPORTS', () => {
  it('holds only three-letter IATA codes', () => {
    for (const [city, codes] of Object.entries(CITY_AIRPORTS)) {
      for (const code of codes.split(',')) expect(code, city).toMatch(/^[A-Z]{3}$/);
    }
  });

  it('has an airport for every team city in the season data', () => {
    const cities = [...seasonTeams.matchAll(/city: '([^']+)'/g)].map(m => m[1]);
    expect(cities.length).toBe(52);
    for (const city of cities) expect(airportsForCity(city), city).not.toEqual([]);
  });

  it('splits multi-airport cities, main airport first', () => {
    expect(airportsForCity('Osaka')).toEqual(['KIX', 'ITM']);
    expect(airportsForCity(undefined)).toEqual([]);
  });
});
