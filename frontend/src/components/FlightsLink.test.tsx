import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import FlightsLink from './FlightsLink';

const q = (el: HTMLElement) => new URL(el.getAttribute('href')!).searchParams.get('q');

beforeEach(() => localStorage.clear());

describe('FlightsLink', () => {
  it('flies from the picked airport and remembers it', async () => {
    const { unmount } = render(<FlightsLink city="Osaka" startDate="2026-03-12" tripDays={5} />);
    expect(q(screen.getByRole('link'))).toBe('Flights from TPE to KIX on 2026-03-12 through 2026-03-16');

    fireEvent.mouseDown(screen.getByRole('combobox', { name: 'From' }));
    fireEvent.click(await screen.findByRole('option', { name: 'Kaohsiung (KHH)' }));
    expect(q(screen.getByRole('link'))).toBe('Flights from KHH to KIX on 2026-03-12 through 2026-03-16');

    unmount();
    render(<FlightsLink city="Perugia" />);
    expect(q(screen.getByRole('link'))).toBe('Flights from KHH to PEG');
  });

  it('opens in a new tab', () => {
    render(<FlightsLink city="Osaka" />);
    expect(screen.getByRole('link')).toHaveAttribute('target', '_blank');
    expect(screen.getByRole('link')).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('renders nothing for a city with no known airport', () => {
    const { container } = render(<FlightsLink city="Atlantis" />);
    expect(container).toBeEmptyDOMElement();
  });
});
