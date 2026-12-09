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
