import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

import { createStudent } from './fixtures/accounts';
import { TodayPage } from './pages/today.page';

test.describe('aujourd’hui', () => {
  test('un élève accueilli arrive sur ses deux séances du jour', async ({ page }) => {
    const { token } = await createStudent({ onboarded: true });
    const today = new TodayPage(page);

    await today.loginWith(token);

    await expect(page).toHaveURL(/\/aujourdhui$/);
    await expect(today.heading).toHaveText('Salut Léo, voici tes séances');
    await expect(today.tab).toHaveAttribute('aria-current', 'page');
    await expect(today.week).toContainText(/0 séance sur \d+/);
    await expect(today.start).toBeVisible();
    await expect(
      page.getByText('M01 · Calculs de base : priorités, relatifs, fractions'),
    ).toBeVisible();
    await expect(today.next).toBeVisible();
    await expect(today.streak).toBeVisible();
  });

  test('ne porte aucune violation d’accessibilité', async ({ page }) => {
    const { token } = await createStudent({ onboarded: true });
    const today = new TodayPage(page);
    await today.loginWith(token);
    await expect(today.start).toBeVisible();

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();

    expect(results.violations).toEqual([]);
  });

  test('ne défile pas horizontalement sur téléphone', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const { token } = await createStudent({ onboarded: true });
    const today = new TodayPage(page);
    await today.loginWith(token);
    await expect(today.start).toBeVisible();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBe(0);
  });
});
