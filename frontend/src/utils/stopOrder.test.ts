import { describe, it, expect } from 'vitest';
import { idsWithMovedStop, nextOrderIndex, shiftedIds, stopsOnDay } from './stopOrder';

const s = (id: number, day: number, order_index: number) => ({ id, day, order_index });
const stops = [s(1, 1, 2), s(2, 1, 0), s(3, 2, 0), s(4, 1, 0)];

describe('stop order', () => {
  it('sorts a day by order_index, then id', () => {
    expect(stopsOnDay(stops, 1).map(x => x.id)).toEqual([2, 4, 1]);
    expect(stopsOnDay(stops, 3)).toEqual([]);
  });

  it('swaps a stop with its neighbour', () => {
    const day1 = stopsOnDay(stops, 1);
    expect(shiftedIds(day1, 4, -1)).toEqual([4, 2, 1]);
    expect(shiftedIds(day1, 4, 1)).toEqual([2, 1, 4]);
  });

  it('leaves the order alone at either end or for an unknown stop', () => {
    const day1 = stopsOnDay(stops, 1);
    expect(shiftedIds(day1, 2, -1)).toEqual([2, 4, 1]);
    expect(shiftedIds(day1, 1, 1)).toEqual([2, 4, 1]);
    expect(shiftedIds(day1, 99, 1)).toEqual([2, 4, 1]);
  });

  it('adds a moved stop to the end of the target day', () => {
    expect(idsWithMovedStop(stopsOnDay(stops, 2), 1)).toEqual([3, 1]);
    expect(idsWithMovedStop([], 1)).toEqual([1]);
  });

  it('puts a new stop after the day’s last one', () => {
    expect(nextOrderIndex(stops, 1)).toBe(3);
    expect(nextOrderIndex(stops, 5)).toBe(0);
  });
});
