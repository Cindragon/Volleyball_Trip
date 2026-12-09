import { describe, it, expect } from 'vitest';
import { DEFAULT_TRIP_DAYS, dayColor, tripDayNumbers, tripDaysOf, tripLengthLabel } from './tripLength';

describe('trip length', () => {
  it('defaults to 5 days, 4 nights', () => {
    expect(tripLengthLabel(DEFAULT_TRIP_DAYS)).toBe('5 days, 4 nights');
  });

  it.each([
    [1, '1 day'],
    [2, '2 days, 1 night'],
    [14, '14 days, 13 nights'],
  ])('labels %i days as "%s"', (days, label) => {
    expect(tripLengthLabel(days)).toBe(label);
  });

  it('numbers the days from 1', () => {
    expect(tripDayNumbers(3)).toEqual([1, 2, 3]);
    expect(tripDayNumbers(0)).toEqual([1]);
  });

  it('treats trips without a length as the old two-day trips', () => {
    expect(tripDaysOf({})).toBe(2);
    expect(tripDaysOf({ duration_days: 9 })).toBe(9);
  });

  it('gives neighbouring days different pin colours', () => {
    expect(dayColor(1)).not.toBe(dayColor(2));
    expect(dayColor(8)).toBe(dayColor(1));
  });
});
