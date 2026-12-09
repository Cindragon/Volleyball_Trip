import type { Page, Route } from '@playwright/test';
import type { Itinerary, ItineraryStop, LeagueSchedule, Match, Player, Team, User } from '../src/types';

/**
 * An in-memory stand-in for the backend, answering the /api calls the pages
 * make. Each test gets its own copy, so tests can run in parallel. It only
 * models what the tests need: it is not a second implementation of the API.
 */

export const ALICE: User = { id: 1, username: 'alice', email: 'alice@example.com', is_admin: false, is_active: true };
export const PASSWORD = 'correct-horse';

export const TEAMS: Team[] = [
  {
    id: 1, name: 'Sir Susa Vim Perugia', short_name: 'Perugia', league: 'SuperLega', country: 'Italy',
    city: 'Perugia', arena_name: 'PalaBarton', lat: 43.0838, lng: 12.3497, primary_color: '#d32f2f',
    roster_source_url: 'https://www.legavolley.it/team/6865', roster_updated_on: '2026-12-09',
  },
  {
    id: 2, name: 'Cuneo Volley', short_name: 'Cuneo', league: 'SuperLega', country: 'Italy',
    city: 'Cuneo', arena_name: 'Pala UBI Banca', lat: 44.3845, lng: 7.5427, primary_color: '#1976d2',
  },
];

export const PLAYERS: Record<number, Player[]> = {
  1: [
    { id: 1, number: 6, name: 'Simone Giannelli', local_name: null, position: 'S', nationality: 'ITA' },
    { id: 2, number: 16, name: 'Kamil Semeniuk', local_name: null, position: 'OH', nationality: 'POL' },
    { id: 3, number: 10, name: 'Luca Loreti', local_name: null, position: 'L', nationality: 'ITA' },
  ],
};

// Dates far in the past and future, so "upcoming" doesn't depend on when the tests run.
const match = (m: Partial<Match>): Match => ({
  id: 1, round: 1, match_date: '2099-01-10', start_time: '18:00', date_confirmed: true, is_home: true,
  opponent_id: 2, opponent_name: 'Cuneo Volley', opponent_short_name: 'Cuneo', venue: 'PalaBarton',
  home_sets: null, away_sets: null, ...m,
});
export const MATCHES: Record<number, Match[]> = {
  1: [
    match({ id: 1, round: 1, match_date: '2020-10-18', is_home: false, venue: 'Pala UBI Banca', home_sets: 2, away_sets: 3 }),
    match({ id: 2, round: 12, match_date: '2099-01-10' }),
    match({ id: 3, round: 13, match_date: '2099-01-17', start_time: null, is_home: false, venue: 'Pala UBI Banca' }),
  ],
};
export const SCHEDULE: LeagueSchedule = {
  source_url: 'https://www.legavolley.it/calendario/', timezone: 'Europe/Rome', complete: true, updated_on: '2026-12-09',
};

type Options = { signedIn?: boolean; itineraries?: Itinerary[] };

export type MockApi = {
  /** Requests the page sent, for asserting on what it asked the API to do. */
  requests: { method: string; path: string; body: unknown }[];
  state: { user: User | null; itineraries: Itinerary[] };
};

const json = (route: Route, status: number, body: unknown) =>
  route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });

export function makeTrip(overrides: Partial<Itinerary> = {}): Itinerary {
  const team = TEAMS[1];
  return {
    id: 7, user_id: ALICE.id, team_id: team.id, title: 'Cuneo trip', visit_date: '2027-03-06',
    duration_days: 5, match_day: 1, notes: '', created_at: '2026-12-01T00:00:00Z', updated_at: '2026-12-01T00:00:00Z',
    team_name: team.name, team_short_name: team.short_name, team_city: team.city, team_country: team.country,
    team_league: team.league, arena_name: team.arena_name, team_lat: team.lat, team_lng: team.lng,
    primary_color: team.primary_color, stops: [],
    ...overrides,
  };
}

export function makeStop(overrides: Partial<ItineraryStop> = {}): ItineraryStop {
  return {
    id: 1, itinerary_id: 7, name: 'Duomo di Cuneo', address: 'Via Roma', lat: 44.39, lng: 7.55,
    category: 'attraction', day: 1, order_index: 0, ...overrides,
  };
}

const byDayThenOrder = (a: ItineraryStop, b: ItineraryStop) => a.day - b.day || a.order_index - b.order_index;

export async function mockApi(page: Page, opts: Options = {}): Promise<MockApi> {
  const mock: MockApi = {
    requests: [],
    state: {
      user: opts.signedIn ? ALICE : null,
      itineraries: structuredClone(opts.itineraries ?? []),
    },
  };
  const { state } = mock;
  let nextId = 100;

  // Maps would need a real key and the network; the pages work without them.
  await page.route(/maps\.(googleapis|gstatic)\.com/, route => route.abort());

  // Only this site's own /api: Google's script URLs contain /api/ too.
  const isOwnApi = (url: URL) => url.hostname === 'localhost' && url.pathname.startsWith('/api/');
  await page.route(isOwnApi, async route => {
    const request = route.request();
    const method = request.method();
    const path = new URL(request.url()).pathname.replace(/^\/api/, '');
    const body = request.postDataJSON?.() ?? null;
    mock.requests.push({ method, path, body });

    const trip = (id: string) => state.itineraries.find(t => t.id === Number(id));
    let m: RegExpMatchArray | null;

    // ── Auth ──
    if (method === 'GET' && path === '/auth/me') return json(route, 200, { user: state.user });
    if (method === 'POST' && path === '/auth/login') {
      if (body?.email === ALICE.email && body?.password === PASSWORD) {
        state.user = ALICE;
        return json(route, 200, { user: ALICE });
      }
      return json(route, 401, { error: 'Invalid email or password' });
    }
    if (method === 'POST' && path === '/auth/logout') {
      state.user = null;
      return json(route, 200, {});
    }

    // ── Teams and places (public) ──
    if (method === 'GET' && path === '/teams') return json(route, 200, { teams: TEAMS });
    if (method === 'GET' && path === '/teams/leagues') return json(route, 200, { leagues: { Italy: ['SuperLega'] } });
    if (method === 'GET' && (m = path.match(/^\/teams\/(\d+)$/))) {
      const team = TEAMS.find(t => t.id === Number(m![1]));
      return team
        ? json(route, 200, { team, players: PLAYERS[team.id] ?? [], matches: MATCHES[team.id] ?? [], schedule: SCHEDULE })
        : json(route, 404, { error: 'Team not found' });
    }
    if (method === 'GET' && path === '/places/nearby') return json(route, 200, { results: [], status: 'OK' });

    // ── Itineraries (signed in) ──
    if (path.startsWith('/itineraries') && !state.user) return json(route, 401, { error: 'Not signed in' });

    if (method === 'GET' && path === '/itineraries') {
      return json(route, 200, {
        itineraries: state.itineraries.map(({ stops, ...t }) => ({ ...t, stop_count: stops?.length ?? 0 })),
      });
    }
    if (method === 'POST' && path === '/itineraries') {
      const team = TEAMS.find(t => t.id === body.team_id)!;
      const created = makeTrip({
        id: nextId++, team_id: team.id, title: body.title, visit_date: body.visit_date,
        duration_days: body.duration_days, match_day: body.match_day, notes: body.notes,
        team_name: team.name, team_short_name: team.short_name, team_city: team.city,
        arena_name: team.arena_name, team_lat: team.lat, team_lng: team.lng,
      });
      state.itineraries.push(created);
      return json(route, 201, { itinerary: created });
    }
    if ((m = path.match(/^\/itineraries\/(\d+)$/))) {
      const t = trip(m[1]);
      if (!t) return json(route, 404, { error: 'Itinerary not found' });
      if (method === 'GET') return json(route, 200, { itinerary: { ...t, stops: [...t.stops!].sort(byDayThenOrder) } });
      if (method === 'PUT') {
        Object.assign(t, body);
        return json(route, 200, { itinerary: t });
      }
      if (method === 'DELETE') {
        state.itineraries = state.itineraries.filter(x => x !== t);
        return json(route, 200, {});
      }
    }
    if (method === 'PUT' && (m = path.match(/^\/itineraries\/(\d+)\/days\/(\d+)\/stops$/))) {
      const t = trip(m[1]);
      if (!t) return json(route, 404, { error: 'Itinerary not found' });
      const day = Number(m[2]);
      (body.stop_ids as number[]).forEach((id, i) => {
        const stop = t.stops!.find(s => s.id === id)!;
        stop.day = day;
        stop.order_index = i;
      });
      return json(route, 200, { stops: [...t.stops!].sort(byDayThenOrder) });
    }
    if (method === 'DELETE' && (m = path.match(/^\/itineraries\/(\d+)\/stops\/(\d+)$/))) {
      const t = trip(m[1]);
      if (t) t.stops = t.stops!.filter(s => s.id !== Number(m![2]));
      return json(route, 200, {});
    }

    return json(route, 404, { error: `No e2e mock for ${method} ${path}` });
  });

  return mock;
}
