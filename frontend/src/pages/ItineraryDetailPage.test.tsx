import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import ItineraryDetailPage from './ItineraryDetailPage';
import { makeItinerary, makeStop } from '../test/fixtures';

const api = vi.hoisted(() => ({
  get: (() => Promise.resolve({ data: {} })) as (id: number) => Promise<unknown>,
  deleted: [] as unknown[][],
  ordered: [] as unknown[][],
  searched: [] as unknown[],
  setDayStops: (() => Promise.resolve({ data: { stops: [] } })) as (...args: unknown[]) => Promise<unknown>,
}));
vi.mock('../services/api', () => ({
  itinerariesApi: {
    get: (id: number) => api.get(id),
    deleteStop: (...args: unknown[]) => { api.deleted.push(args); return Promise.resolve(); },
    setDayStops: (...args: unknown[]) => { api.ordered.push(args); return api.setDayStops(...args); },
  },
  placesApi: { nearby: (params: unknown) => { api.searched.push(params); return Promise.resolve({ data: { results: [] } }); } },
}));
// Google Maps needs a browser and a key; the map has its own small surface.
vi.mock('../components/Itinerary/TripMap', () => ({
  default: ({ stops }: { stops: unknown[] }) => <div data-testid="trip-map">{stops.length} pins</div>,
}));

const stops = [
  makeStop({ id: 1, name: 'Mole Antonelliana', day: 1 }),
  makeStop({ id: 2, name: 'Museo Egizio', day: 1, category: 'museum' }),
  makeStop({ id: 3, name: 'Eataly Lingotto', day: 2, category: 'restaurant' }),
];

function renderPage() {
  return render(
    <MemoryRouter initialEntries={['/itineraries/7']}>
      <Routes>
        <Route path="/itineraries/:id" element={<ItineraryDetailPage />} />
        <Route path="/itineraries" element={<p>My trips list</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  api.deleted = [];
  api.ordered = [];
  api.searched = [];
  localStorage.clear();
  api.get = () => Promise.resolve({ data: { itinerary: makeItinerary({ stops }) } });
});

describe('ItineraryDetailPage', () => {
  it('shows the trip with day 1 stops and every pin on the map', async () => {
    renderPage();
    expect(await screen.findByRole('heading', { name: 'Turin weekend' })).toBeInTheDocument();
    expect(screen.getByText('Mole Antonelliana')).toBeInTheDocument();
    expect(screen.getByText('Museo Egizio')).toBeInTheDocument();
    expect(screen.queryByText('Eataly Lingotto')).not.toBeInTheDocument();
    expect(screen.getByTestId('trip-map')).toHaveTextContent('3 pins');
  });

  it('links to a round-trip Google Flights search for the trip dates', async () => {
    api.get = () => Promise.resolve({ data: { itinerary: makeItinerary({ team_city: 'Cuneo', stops }) } });
    renderPage();
    const link = await screen.findByRole('link', { name: /to TRN on Google Flights/i });
    const url = new URL(link.getAttribute('href')!);
    expect(url.origin + url.pathname).toBe('https://www.google.com/travel/flights');
    expect(url.searchParams.get('q')).toBe('Flights from TPE to TRN on 2026-12-05 through 2026-12-06');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('shows a tab for every day of a longer trip and flies back on the last day', async () => {
    api.get = () => Promise.resolve({ data: { itinerary: makeItinerary({
      team_city: 'Cuneo', duration_days: 5,
      stops: [...stops, makeStop({ id: 4, name: 'Langhe vineyards', day: 5 })],
    }) } });
    renderPage();
    expect(await screen.findAllByRole('tab')).toHaveLength(5);
    expect(screen.getByText(/5 days, 4 nights/, { selector: 'p' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /Day 5/ }));
    expect(screen.getByText('Langhe vineyards')).toBeInTheDocument();
    expect(screen.queryByText('Mole Antonelliana')).not.toBeInTheDocument();

    const link = screen.getByRole('link', { name: /to TRN on Google Flights/i });
    expect(new URL(link.getAttribute('href')!).searchParams.get('q'))
      .toBe('Flights from TPE to TRN on 2026-12-05 through 2026-12-09');
  });

  it('moves a stop up within its day', async () => {
    api.setDayStops = () => Promise.resolve({ data: { stops: [
      { ...stops[1], order_index: 0 }, { ...stops[0], order_index: 1 }, stops[2],
    ] } });
    renderPage();
    expect(await screen.findByRole('button', { name: 'Move Mole Antonelliana up' })).toBeDisabled();

    fireEvent.click(screen.getByRole('button', { name: 'Move Museo Egizio up' }));
    await waitFor(() => expect(api.ordered).toEqual([[7, 1, [2, 1]]]));
    await waitFor(() => expect(screen.getByRole('button', { name: 'Move Museo Egizio up' })).toBeDisabled());
    expect(screen.getAllByRole('button', { name: /^Move .* up$/ }).map(b => b.getAttribute('aria-label')))
      .toEqual(['Move Museo Egizio up', 'Move Mole Antonelliana up']);
  });

  it('moves a stop to the end of another day', async () => {
    api.setDayStops = () => Promise.resolve({ data: { stops: [
      stops[1], { ...stops[2], order_index: 0 }, { ...stops[0], day: 2, order_index: 1 },
    ] } });
    renderPage();
    fireEvent.click(await screen.findByRole('button', { name: 'Move Mole Antonelliana to another day' }));
    fireEvent.click(await screen.findByRole('menuitem', { name: 'Move to Day 2' }));

    await waitFor(() => expect(api.ordered).toEqual([[7, 2, [3, 1]]]));
    await waitFor(() => expect(screen.queryByText('Mole Antonelliana')).not.toBeInTheDocument());
    expect(screen.getByRole('tab', { name: /Day 2/ })).toHaveTextContent('(2)');
  });

  it('dates the days around a match on day 3 and flies out on day 1', async () => {
    api.get = () => Promise.resolve({ data: { itinerary: makeItinerary({
      team_city: 'Cuneo', duration_days: 5, match_day: 3, visit_date: '2026-12-05',
      stops: [makeStop({ id: 5, name: 'Pala Gianni Asti tour', day: 3 })],
    }) } });
    renderPage();
    const tabs = await screen.findAllByRole('tab');
    expect(tabs[0]).toHaveTextContent('Day 1 — Thu, Dec 3');
    expect(tabs[2]).toHaveTextContent('🏐 Day 3 — Sat, Dec 5');
    expect(tabs[0]).not.toHaveTextContent('🏐');

    const link = screen.getByRole('link', { name: /to TRN on Google Flights/i });
    expect(new URL(link.getAttribute('href')!).searchParams.get('q'))
      .toBe('Flights from TPE to TRN on 2026-12-03 through 2026-12-07');

    fireEvent.click(tabs[2]);
    expect(screen.getByText('Match venue')).toBeInTheDocument();
  });

  it('shows where the user sleeps each night and offers to find a hotel', async () => {
    api.get = () => Promise.resolve({ data: { itinerary: makeItinerary({
      duration_days: 3,
      stops: [makeStop({ id: 6, name: 'Hotel Principi', day: 1, category: 'lodging' })],
    }) } });
    renderPage();
    expect(await screen.findByText('Hotel Principi', { selector: 'strong' })).toBeInTheDocument();

    // No night after the last day.
    fireEvent.click(screen.getByRole('tab', { name: /Day 3/ }));
    expect(screen.queryByText(/night 3/i)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /Day 2/ }));
    expect(screen.getByText('No hotel for night 2 yet')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Find a hotel' }));
    await waitFor(() => expect(api.searched.at(-1)).toMatchObject({ type: 'lodging' }));
  });

  it('shows no flight link for a city with no known airport', async () => {
    renderPage();
    await screen.findByRole('heading', { name: 'Turin weekend' });
    expect(screen.queryByRole('link', { name: /flights/i })).not.toBeInTheDocument();
  });

  it('switches to the day 2 stops', async () => {
    renderPage();
    fireEvent.click(await screen.findByRole('tab', { name: /Day 2/ }));
    expect(screen.getByText('Eataly Lingotto')).toBeInTheDocument();
    expect(screen.queryByText('Mole Antonelliana')).not.toBeInTheDocument();
  });

  it('removes a deleted stop from the list, the counts and the map', async () => {
    renderPage();
    fireEvent.click(await screen.findByRole('button', { name: 'Remove stop Museo Egizio' }));

    await waitFor(() => expect(screen.queryByText('Museo Egizio')).not.toBeInTheDocument());
    expect(api.deleted).toEqual([[7, 2]]);
    expect(screen.getByRole('tab', { name: /Day 1/ })).toHaveTextContent('(1)');
    expect(screen.getByText(/2 total stops/)).toBeInTheDocument();
    expect(screen.getByTestId('trip-map')).toHaveTextContent('2 pins');
  });

  it('opens the add-stop dialog', async () => {
    renderPage();
    await screen.findByRole('heading', { name: 'Turin weekend' });
    fireEvent.click(screen.getAllByRole('button', { name: 'Add stop' })[0]);
    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByText('Nearby Pala Gianni Asti')).toBeInTheDocument();
  });

  it('goes back to the trip list when the trip cannot be loaded', async () => {
    api.get = () => Promise.reject(new Error('404'));
    renderPage();
    expect(await screen.findByText('My trips list')).toBeInTheDocument();
  });
});
