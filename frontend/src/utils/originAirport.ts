import { DEFAULT_ORIGIN } from './googleFlights';

/** Taiwan airports with international flights, offered as the flight origin. */
export const ORIGIN_AIRPORTS = [
  { code: 'TPE', label: 'Taipei Taoyuan (TPE)' },
  { code: 'TSA', label: 'Taipei Songshan (TSA)' },
  { code: 'RMQ', label: 'Taichung (RMQ)' },
  { code: 'KHH', label: 'Kaohsiung (KHH)' },
] as const;

const STORAGE_KEY = 'volleytrip.originAirport';

/** The origin the user picked last time on this device, or TPE. */
export function loadOriginAirport(): string {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && ORIGIN_AIRPORTS.some(a => a.code === saved)) return saved;
  } catch {
    // Storage can be unavailable (private mode, blocked cookies): use the default.
  }
  return DEFAULT_ORIGIN;
}

export function saveOriginAirport(code: string): void {
  try {
    localStorage.setItem(STORAGE_KEY, code);
  } catch {
    // Not remembered, but the link still uses it for this page view.
  }
}
