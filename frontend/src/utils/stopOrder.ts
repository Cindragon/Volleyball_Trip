import type { ItineraryStop } from '../types';

type Ordered = Pick<ItineraryStop, 'id' | 'day' | 'order_index'>;

/** A day's stops in display order (order_index, then id, as the API sorts them). */
export function stopsOnDay<T extends Ordered>(stops: T[], day: number): T[] {
  return stops
    .filter(s => s.day === day)
    .sort((a, b) => a.order_index - b.order_index || a.id - b.id);
}

/** The day's stop ids with one stop moved one place up (-1) or down (+1). */
export function shiftedIds(dayStops: Ordered[], stopId: number, direction: -1 | 1): number[] {
  const ids = dayStops.map(s => s.id);
  const from = ids.indexOf(stopId);
  const to = from + direction;
  if (from < 0 || to < 0 || to >= ids.length) return ids;
  [ids[from], ids[to]] = [ids[to], ids[from]];
  return ids;
}

/** The target day's stop ids with the moved stop added at the end. */
export function idsWithMovedStop(targetDayStops: Ordered[], stopId: number): number[] {
  return [...targetDayStops.map(s => s.id).filter(id => id !== stopId), stopId];
}

/** order_index that puts a new stop after the day's existing ones. */
export function nextOrderIndex(stops: Ordered[], day: number): number {
  const onDay = stops.filter(s => s.day === day);
  return onDay.length === 0 ? 0 : Math.max(...onDay.map(s => s.order_index)) + 1;
}
