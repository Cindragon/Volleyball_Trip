import { describe, it, expect } from 'vitest';
import { matchDayOf, tripDayDate } from './tripLength';

describe('trip dates around the match', () => {
  it('counts days from the match date and the match day', () => {
    expect(tripDayDate('2026-12-05', 3, 1)).toBe('2026-12-03');
    expect(tripDayDate('2026-12-05', 3, 3)).toBe('2026-12-05');
    expect(tripDayDate('2026-12-05', 3, 5)).toBe('2026-12-07');
    expect(tripDayDate('2026-03-01', 2, 1)).toBe('2026-02-28');
  });

  it('treats trips without a match day as starting on match day', () => {
    expect(matchDayOf({})).toBe(1);
    expect(matchDayOf({ match_day: 4 })).toBe(4);
  });
});
