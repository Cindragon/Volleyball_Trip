import { airportsForCity } from './airports';

export const DEFAULT_ORIGIN = 'TPE';

export interface FlightSearch {
  /** Destination IATA code(s); with a comma-separated list only the first is used. */
  to: string;
  /** Origin IATA code(s); defaults to TPE. */
  from?: string;
  /** Outbound date, YYYY-MM-DD. Without it the link has no dates. */
  outbound?: string;
  /** Return date, YYYY-MM-DD. Without it the trip is one way. */
  return?: string;
  currency?: string;
}

const firstCode = (codes: string) => codes.split(',')[0].trim().toUpperCase();

/**
 * A Google Flights search link with origin, destination and dates filled in.
 * It calls no flight API: the user opens it to see live fares themselves.
 */
export function googleFlightsUrl(search: FlightSearch): string {
  const from = firstCode(search.from || DEFAULT_ORIGIN);
  const to = firstCode(search.to);
  let q = `Flights from ${from} to ${to}`;
  if (search.outbound) {
    q += search.return
      ? ` on ${search.outbound} through ${search.return}`
      : ` on ${search.outbound} one way`;
  }
  const params = new URLSearchParams({ q, curr: search.currency ?? 'TWD', hl: 'zh-TW' });
  return `https://www.google.com/travel/flights?${params}`;
}

/** Adds days to a YYYY-MM-DD date, in UTC so local time zones can't shift it. */
export function addDays(date: string, days: number): string {
  const [y, m, d] = date.slice(0, 10).split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

/**
 * The flight link for a team's home city, or null when no airport is known for it.
 * With a start date the link is a round trip: out on the first day of the trip,
 * back on its last day (`tripDays` long).
 */
export function teamFlightsUrl(
  city: string,
  trip: { startDate?: string; tripDays?: number; from?: string } = {},
): string | null {
  const airports = airportsForCity(city);
  if (airports.length === 0) return null;
  const { startDate, tripDays = 1, from } = trip;
  if (!startDate) return googleFlightsUrl({ to: airports[0], from });
  const outbound = startDate.slice(0, 10);
  return googleFlightsUrl({ to: airports[0], from, outbound, return: addDays(outbound, Math.max(1, tripDays) - 1) });
}
