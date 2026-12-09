import { test, expect } from '@playwright/test';
import { mockApi, ALICE, PASSWORD } from './mockApi';

const flightsQuery = (href: string | null) => new URL(href!).searchParams.get('q');

test('browses to a team and links to Google Flights from the chosen airport', async ({ page }) => {
  await mockApi(page);
  await page.goto('/teams');

  await page.getByText('Sir Susa Vim Perugia').click();
  await expect(page).toHaveURL(/\/teams\/1$/);
  await expect(page.getByRole('heading', { name: 'Sir Susa Vim Perugia' })).toBeVisible();

  const flights = page.getByRole('link', { name: /to PEG on Google Flights/ });
  await expect(flights).toHaveAttribute('target', '_blank');
  await expect(flights).toHaveAttribute('rel', 'noopener noreferrer');
  const href = await flights.getAttribute('href');
  expect(href).toMatch(/^https:\/\/www\.google\.com\/travel\/flights\?/);
  expect(flightsQuery(href)).toBe('Flights from TPE to PEG');
  expect(new URL(href!).searchParams.get('curr')).toBe('TWD');

  // The picked origin changes the link and is remembered after a reload.
  await page.getByRole('combobox', { name: 'From' }).click();
  await page.getByRole('option', { name: 'Kaohsiung (KHH)' }).click();
  expect(flightsQuery(await flights.getAttribute('href'))).toBe('Flights from KHH to PEG');

  await page.reload();
  const reloaded = page.getByRole('link', { name: /from KHH to PEG on Google Flights/ });
  expect(flightsQuery(await reloaded.getAttribute('href'))).toBe('Flights from KHH to PEG');
});

test("shows a team's roster by position, and says when none is known", async ({ page }) => {
  await mockApi(page);
  await page.goto('/teams/1');

  const roster = page.getByRole('region', { name: 'Roster' });
  await expect(roster.getByRole('list', { name: 'Setters' })).toContainText('Simone Giannelli');
  await expect(roster.getByRole('list', { name: 'Outside hitters' })).toContainText('Kamil Semeniuk');
  await expect(roster.getByRole('list', { name: 'Liberos' })).toContainText('Luca Loreti');
  await expect(roster).toContainText('3 players · as of Dec 9, 2026');
  await expect(roster.getByRole('link', { name: 'Source' })).toHaveAttribute('href', 'https://www.legavolley.it/team/6865');

  await page.goto('/teams/2');
  await expect(page.getByText('Roster not available yet.')).toBeVisible();
});

test("shows a team's matches and plans a trip from a home match", async ({ page }) => {
  const api = await mockApi(page, { signedIn: true });
  await page.goto('/teams/1');

  const schedule = page.getByRole('region', { name: 'Schedule' });
  await expect(schedule).toContainText('Local time in Italy · as of Dec 9, 2026');
  await expect(schedule.getByRole('link', { name: 'Official schedule' }))
    .toHaveAttribute('href', 'https://www.legavolley.it/calendario/');

  const results = schedule.getByRole('list', { name: 'Results' });
  await expect(results).toContainText('at Cuneo Volley');
  await expect(results.getByLabel('Won 3–2')).toBeVisible();

  const upcoming = schedule.getByRole('list', { name: 'Upcoming' });
  await expect(upcoming.getByRole('listitem')).toHaveCount(2);
  await expect(upcoming.getByRole('listitem').nth(1)).toContainText('Time TBC');
  // Only the home match offers a trip.
  await expect(upcoming.getByRole('button', { name: 'Plan trip' })).toHaveCount(1);
  await upcoming.getByRole('button', { name: 'Plan trip' }).click();

  const dialog = page.getByRole('dialog');
  await expect(dialog.getByLabel('Trip title')).toHaveValue('Perugia vs Cuneo');
  await expect(dialog.getByLabel('Match date')).toHaveValue('2099-01-10');
  await dialog.getByRole('button', { name: 'Create trip' }).click();

  await expect(page).toHaveURL(/\/itineraries\/\d+$/);
  const created = api.requests.find(r => r.method === 'POST' && r.path === '/itineraries');
  expect(created?.body).toMatchObject({ team_id: 1, title: 'Perugia vs Cuneo', visit_date: '2099-01-10' });
});

test('picks the match date from the home match list', async ({ page }) => {
  await mockApi(page, { signedIn: true });
  await page.goto('/teams/1');
  await page.getByRole('button', { name: 'Plan a trip' }).click();

  const dialog = page.getByRole('dialog');
  await expect(dialog.getByLabel('Match date')).toHaveValue('');
  await dialog.getByRole('combobox', { name: 'Home match' }).click();
  await page.getByRole('option', { name: /Sat, Jan 10 18:00 · vs Cuneo/ }).click();
  await expect(dialog.getByLabel('Match date')).toHaveValue('2099-01-10');
  await expect(dialog.getByLabel('Trip title')).toHaveValue('Perugia vs Cuneo');
});

test('signs in from a team page and comes back to it', async ({ page }) => {
  await mockApi(page);
  await page.goto('/teams/2');

  // The button's tooltip gives it this accessible name; it reads "Sign in to plan".
  await page.getByRole('button', { name: 'Sign in to create a trip' }).click();
  await expect(page).toHaveURL(/\/login$/);

  await page.getByLabel('Email').fill(ALICE.email);
  await page.getByLabel('Password').fill('wrong password');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('alert')).toContainText('Invalid email or password');

  await page.getByLabel('Password').fill(PASSWORD);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/teams\/2$/);
  await expect(page.getByRole('button', { name: 'Plan a trip' })).toBeVisible();
});

test('sends signed-out visitors from My Trips to the sign-in page', async ({ page }) => {
  await mockApi(page);
  await page.goto('/itineraries');
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible();
});
