import { describe, it, expect, beforeEach } from 'vitest';
import { loadOriginAirport, saveOriginAirport } from './originAirport';

beforeEach(() => localStorage.clear());

describe('origin airport', () => {
  it('defaults to TPE', () => {
    expect(loadOriginAirport()).toBe('TPE');
  });

  it('remembers the last choice', () => {
    saveOriginAirport('KHH');
    expect(loadOriginAirport()).toBe('KHH');
  });

  it('ignores a stored value that is not an offered airport', () => {
    localStorage.setItem('volleytrip.originAirport', 'JFK');
    expect(loadOriginAirport()).toBe('TPE');
  });
});
