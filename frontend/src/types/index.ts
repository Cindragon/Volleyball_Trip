export interface User {
  id: number;
  username: string;
  email: string;
  is_admin?: boolean;
  is_active?: boolean;
  created_at?: string;
}

export interface AdminPlace {
  id: number;
  city: string;
  name: string;
  address: string | null;
  lat: number;
  lng: number;
  category: 'tourist_attraction' | 'restaurant' | 'lodging' | 'museum';
  rating: number;
  created_by?: number | null;
  created_at?: string;
}

export interface Team {
  id: number;
  name: string;
  short_name: string;
  league: string;
  country: string;
  city: string;
  arena_name: string;
  lat: number;
  lng: number;
  logo_url?: string;
  primary_color: string;
  website_url?: string;
  /** false once the team has left its league; its page still loads for old trips. */
  is_active?: boolean;
  /** Where the roster came from, and the date it was captured (YYYY-MM-DD). */
  roster_source_url?: string | null;
  roster_updated_on?: string | null;
}

export type PlayerPosition = 'S' | 'OH' | 'OP' | 'MB' | 'L';

export interface Player {
  id: number;
  number: number | null;
  name: string;
  /** Name in the league's own script (Japanese), when known. */
  local_name: string | null;
  position: PlayerPosition | null;
  /** The league's 3-letter sporting nationality code, when known. */
  nationality: string | null;
}

/** A league match of one team, seen from that team's side. */
export interface Match {
  id: number;
  round: number;
  /** Local date in the league's country, YYYY-MM-DD. */
  match_date: string;
  /** Local start time, HH:MM; null until the league fixes it. */
  start_time: string | null;
  /** False when the league lists only the round's date for this match. */
  date_confirmed: boolean;
  is_home: boolean;
  opponent_id: number;
  opponent_name: string;
  opponent_short_name: string;
  venue: string | null;
  home_sets: number | null;
  away_sets: number | null;
}

export interface LeagueSchedule {
  source_url: string;
  /** IANA time zone the league's dates and times are in. */
  timezone: string;
  /** False while the league has announced only part of the season. */
  complete: boolean;
  updated_on: string;
}

export interface ItineraryStop {
  id: number;
  itinerary_id: number;
  place_id?: string;
  name: string;
  address?: string;
  lat: number;
  lng: number;
  category: 'attraction' | 'restaurant' | 'lodging' | 'museum' | 'shopping' | 'other';
  /** 1-based day of the trip, up to the itinerary's duration_days. */
  day: number;
  order_index: number;
  notes?: string;
  photo_reference?: string;
}

export interface Itinerary {
  id: number;
  user_id: number;
  team_id: number;
  title: string;
  visit_date: string;
  /** Trip length in days; the match is on day 1. */
  duration_days: number;
  /** Which day of the trip the match (visit_date) is on. */
  match_day: number;
  notes?: string;
  created_at: string;
  updated_at: string;
  // Joined fields
  team_name: string;
  team_short_name: string;
  team_city: string;
  team_country: string;
  team_league: string;
  arena_name: string;
  team_lat: number;
  team_lng: number;
  primary_color: string;
  stop_count?: number;
  stops?: ItineraryStop[];
}

export interface NearbyPlace {
  place_id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  rating?: number;
  user_ratings_total?: number;
  types: string[];
  photo_reference?: string;
  opening_hours?: { open_now: boolean };
}

export type PlaceType =
  | 'tourist_attraction'
  | 'restaurant'
  | 'lodging'
  | 'museum'
  | 'shopping_mall'
  | 'park'
  | 'cafe';

export const COUNTRY_FLAGS: Record<string, string> = {
  Italy: '🇮🇹',
  Japan: '🇯🇵',
  Poland: '🇵🇱',
  Turkey: '🇹🇷',
};

export const LEAGUE_DISPLAY: Record<string, { label: string; country: string }> = {
  SuperLega:    { label: 'SuperLega',   country: 'Italy'  },
  'SV.League':  { label: 'SV.League',   country: 'Japan'  },
  // Renamed TAURON Liga in 2026-27; the stored league key stays 'PlusLiga'.
  PlusLiga:     { label: 'TAURON Liga', country: 'Poland' },
  'Efeler Ligi':{ label: 'Efeler Ligi', country: 'Turkey' },
};

export const CATEGORY_ICONS: Record<string, string> = {
  attraction: '🏛️',
  restaurant:  '🍽️',
  lodging:     '🏨',
  museum:      '🖼️',
  shopping:    '🛍️',
  other:       '📍',
};

/** Display name of a league key (e.g. 'PlusLiga' → 'TAURON Liga'). */
export function leagueLabel(league: string): string {
  return LEAGUE_DISPLAY[league]?.label ?? league;
}
