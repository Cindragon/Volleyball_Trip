import { describe, it, expect } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import TeamRoster from './TeamRoster';
import type { Player, Team } from '../../types';

const TEAM: Team = {
  id: 1, name: 'OSAKA BLUTEON', short_name: 'Bluteon', league: 'SV.League', country: 'Japan', city: 'Osaka',
  arena_name: 'Panasonic Arena', lat: 34.7, lng: 135.5, primary_color: '#1565c0',
  website_url: 'https://osakavolleyball.com',
  roster_source_url: 'https://www.svleague.jp/team/osakab/player/', roster_updated_on: '2026-12-09',
};
const player = (p: Partial<Player>): Player =>
  ({ id: 1, number: null, name: 'X', local_name: null, position: null, nationality: null, ...p });

describe('TeamRoster', () => {
  it('groups players by position with number, local name and nationality', () => {
    render(<TeamRoster team={TEAM} players={[
      player({ id: 1, number: 11, name: 'Nishida Yuji', local_name: '西田 有志', position: 'OP' }),
      player({ id: 2, number: 6, name: 'Antoine Brizard', position: 'S', nationality: 'FRA' }),
      player({ id: 3, number: 13, name: 'Yamamoto Tomohiro', position: 'L' }),
    ]} />);

    const opposites = screen.getByRole('list', { name: 'Opposites' });
    expect(within(opposites).getByText('Nishida Yuji')).toBeInTheDocument();
    expect(within(opposites).getByText('西田 有志')).toBeInTheDocument();
    expect(within(opposites).getByText('11')).toBeInTheDocument();
    expect(within(screen.getByRole('list', { name: 'Setters' })).getByText('FRA')).toBeInTheDocument();
    expect(screen.queryByRole('list', { name: 'Middle blockers' })).not.toBeInTheDocument();

    // Setters come before liberos.
    const groups = screen.getAllByRole('list').map(l => l.getAttribute('aria-label'));
    expect(groups).toEqual(['Setters', 'Opposites', 'Liberos']);
  });

  it('says when and where the roster was taken', () => {
    render(<TeamRoster team={TEAM} players={[player({ name: 'A' })]} />);
    expect(screen.getByText(/as of Dec 9, 2026/)).toBeInTheDocument();
    const source = screen.getByRole('link', { name: 'Source' });
    expect(source).toHaveAttribute('href', TEAM.roster_source_url);
    expect(source).toHaveAttribute('target', '_blank');
    expect(source).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('points to the official website when no roster is known', () => {
    render(<TeamRoster team={{ ...TEAM, roster_source_url: null }} players={[]} />);
    expect(screen.getByText(/Roster not available yet/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'official website' })).toHaveAttribute('href', TEAM.website_url);
  });
});
