import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import TeamSchedule from './TeamSchedule';
import type { LeagueSchedule, Match, Team } from '../../types';

const TEAM: Team = {
  id: 1, name: 'Sir Susa Scai Perugia', short_name: 'Perugia', league: 'SuperLega', country: 'Italy', city: 'Perugia',
  arena_name: 'Pala Barton Energy', lat: 43.1, lng: 12.4, primary_color: '#d32f2f',
};
const SCHEDULE: LeagueSchedule = {
  source_url: 'https://www.legavolley.it/calendario/', timezone: 'Europe/Rome', complete: true, updated_on: '2026-12-09',
};
const match = (m: Partial<Match>): Match => ({
  id: 1, round: 1, match_date: '2099-01-10', start_time: '18:00', date_confirmed: true, is_home: true,
  opponent_id: 2, opponent_name: 'Itas Trentino', opponent_short_name: 'Trentino', venue: 'Pala Barton Energy',
  home_sets: null, away_sets: null, ...m,
});
const renderSchedule = (props: Partial<Parameters<typeof TeamSchedule>[0]>) =>
  render(<MemoryRouter><TeamSchedule team={TEAM} matches={[]} schedule={SCHEDULE} {...props} /></MemoryRouter>);

describe('TeamSchedule', () => {
  it('splits matches into upcoming and results, with home and away', () => {
    renderSchedule({ matches: [
      match({ id: 1, match_date: '2020-10-18', is_home: false, opponent_name: 'Cuneo', home_sets: 2, away_sets: 3 }),
      match({ id: 2, match_date: '2099-01-10' }),
      match({ id: 3, match_date: '2099-01-17', is_home: false, start_time: null, date_confirmed: false }),
    ] });
    const results = screen.getByRole('list', { name: 'Results' });
    expect(results).toHaveTextContent('at Cuneo');
    expect(within(results).getByLabelText('Won 3–2')).toBeInTheDocument();

    const upcoming = within(screen.getByRole('list', { name: 'Upcoming' })).getAllByRole('listitem');
    expect(upcoming).toHaveLength(2);
    expect(upcoming[0]).toHaveTextContent('Sat, Jan 10');
    expect(upcoming[0]).toHaveTextContent('Home');
    expect(upcoming[1]).toHaveTextContent('(round date)');
    expect(upcoming[1]).toHaveTextContent('Time TBC');
  });

  it('leaves out an unknown start time once the match is played', () => {
    renderSchedule({ matches: [match({ match_date: '2020-10-18', start_time: null, home_sets: 3, away_sets: 0 })] });
    const results = screen.getByRole('list', { name: 'Results' });
    expect(results).toHaveTextContent('Round 1');
    expect(results).not.toHaveTextContent('Time TBC');
  });

  it('offers a trip only on upcoming home matches, when signed in', () => {
    const onPlanTrip = vi.fn();
    const home = match({ id: 2 });
    renderSchedule({ matches: [home, match({ id: 3, is_home: false })], onPlanTrip });
    const buttons = screen.getAllByRole('button', { name: 'Plan trip' });
    expect(buttons).toHaveLength(1);
    fireEvent.click(buttons[0]);
    expect(onPlanTrip).toHaveBeenCalledWith(home);
  });

  it('shows the first six and expands to all', () => {
    const many = Array.from({ length: 8 }, (_, i) => match({ id: i + 1, match_date: `2099-02-${String(i + 1).padStart(2, '0')}` }));
    renderSchedule({ matches: many });
    const list = screen.getByRole('list', { name: 'Upcoming' });
    expect(within(list).getAllByRole('listitem')).toHaveLength(6);
    fireEvent.click(screen.getByRole('button', { name: 'Show all 8' }));
    expect(within(list).getAllByRole('listitem')).toHaveLength(8);
  });

  it('says when the league has only announced part of the season, or has no schedule here', () => {
    const { unmount } = renderSchedule({ matches: [match({})], schedule: { ...SCHEDULE, complete: false } });
    expect(screen.getByText(/later rounds aren't listed yet/)).toBeInTheDocument();
    unmount();
    renderSchedule({ matches: [], schedule: null });
    expect(screen.getByText(/Schedule not available yet/)).toBeInTheDocument();
  });
});
