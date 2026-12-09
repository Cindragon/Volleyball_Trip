import { test, expect } from '@playwright/test';
import { mockApi, makeTrip, makeStop } from './mockApi';

const flightsQuery = (href: string | null) => new URL(href!).searchParams.get('q');

test('plans a 5-day trip from a team page', async ({ page }) => {
  const api = await mockApi(page, { signedIn: true });
  await page.goto('/teams/2');

  await page.getByRole('button', { name: 'Plan a trip' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByLabel('Trip title')).toHaveValue('Cuneo Pilgrimage');
  await dialog.getByLabel('Match date').fill('2027-03-06');
  await dialog.getByRole('button', { name: 'Create trip' }).click();

  await expect(page).toHaveURL(/\/itineraries\/100$/);
  const created = api.requests.find(r => r.method === 'POST' && r.path === '/itineraries');
  expect(created?.body).toMatchObject({
    team_id: 2, title: 'Cuneo Pilgrimage', visit_date: '2027-03-06', duration_days: 5, match_day: 1,
  });

  // Five day tabs, the match on day 1, and a round-trip flight search for the whole trip.
  await expect(page.getByRole('tab')).toHaveCount(5);
  await expect(page.getByRole('tab').first()).toHaveText(/🏐 Day 1 — Sat, Mar 6/);
  await expect(page.getByRole('tab').last()).toHaveText(/Day 5 — Wed, Mar 10/);
  const flights = page.getByRole('link', { name: /from TPE to TRN on Google Flights/ });
  expect(flightsQuery(await flights.getAttribute('href')))
    .toBe('Flights from TPE to TRN on 2027-03-06 through 2027-03-10');
});

test('reorders stops and moves one to another day', async ({ page }) => {
  const api = await mockApi(page, {
    signedIn: true,
    itineraries: [makeTrip({
      stops: [
        makeStop({ id: 1, name: 'Duomo di Cuneo', order_index: 0 }),
        makeStop({ id: 2, name: 'Via Roma cafe', category: 'restaurant', order_index: 1 }),
      ],
    })],
  });
  await page.goto('/itineraries');
  await page.getByText('Cuneo trip').click();
  await expect(page).toHaveURL(/\/itineraries\/7$/);
  await expect(page.getByRole('tab', { name: /Day 1 .*\(2\)/ })).toBeVisible();

  await page.getByRole('button', { name: 'Move Duomo di Cuneo down' }).click();
  await expect(page.getByRole('button', { name: 'Move Duomo di Cuneo up' })).toBeEnabled();
  expect(api.requests.at(-1)).toMatchObject({
    method: 'PUT', path: '/itineraries/7/days/1/stops', body: { stop_ids: [2, 1] },
  });

  await page.getByRole('button', { name: 'Move Duomo di Cuneo to another day' }).click();
  await page.getByRole('menuitem', { name: 'Move to Day 3' }).click();
  await expect(page.getByRole('tab', { name: /Day 1 .*\(1\)/ })).toBeVisible();
  await expect(page.getByRole('tab', { name: /Day 3 .*\(1\)/ })).toBeVisible();

  await page.getByRole('tab', { name: /Day 3/ }).click();
  await expect(page.getByText('Duomo di Cuneo')).toBeVisible();
  await expect(page.getByText('Via Roma cafe')).toBeHidden();
});
