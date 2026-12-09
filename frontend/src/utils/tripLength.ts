import { addDays } from './googleFlights';

/** Trip length limits enforced by the API (backend/src/utils/limits.ts). */
export const DEFAULT_TRIP_DAYS = 5;
export const MAX_TRIP_DAYS = 14;

/** "5 days, 4 nights", "1 day". */
export function tripLengthLabel(days: number): string {
  if (days <= 1) return '1 day';
  const nights = days - 1;
  return `${days} days, ${nights} ${nights === 1 ? 'night' : 'nights'}`;
}

/** Day numbers 1..days. */
export const tripDayNumbers = (days: number) => Array.from({ length: Math.max(1, days) }, (_, i) => i + 1);

/** Trips made before trip length existed were two days long. */
export const tripDaysOf = (itinerary: { duration_days?: number }) => itinerary.duration_days ?? 2;

/** Trips made before the match day existed started on match day. */
export const matchDayOf = (itinerary: { match_day?: number }) => itinerary.match_day ?? 1;

/** YYYY-MM-DD of a trip day, given the match date and which day the match is on. */
export const tripDayDate = (matchDate: string, matchDay: number, day: number) =>
  addDays(matchDate, day - matchDay);

// Map pin colours, one per day, repeating after the last.
const DAY_COLORS = ['#2c666e', '#ea517f', '#2376b7', '#e8a33d', '#7b5ea7', '#3d9a5b', '#c4572e'];

export const dayColor = (day: number) => DAY_COLORS[(Math.max(1, day) - 1) % DAY_COLORS.length];
