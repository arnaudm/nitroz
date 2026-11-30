import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

import { createAdmin, createStudent } from './fixtures/accounts';
import { TodayPage } from './pages/today.page';

test.describe('administration', () => {
  test('l’éditeur ouvre le tableau de bord depuis son compte', async ({ page }) => {
    const { token } = await createAdmin();
    await new TodayPage(page).loginWith(token);

    await page.goto('/compte');
    await page.getByRole('link', { name: 'Administration' }).click();

    await expect(page).toHaveURL(/\/admin$/);
    await expect(page.getByRole('heading', { name: 'Administration', level: 1 })).toBeVisible();
    await expect(page.getByText('Élèves inscrits')).toBeVisible();
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    expect(results.violations).toEqual([]);
  });

  test('pour un élève, l’administration n’existe pas', async ({ page }) => {
    const { token } = await createStudent({ onboarded: true });
    await new TodayPage(page).loginWith(token);

    await page.goto('/admin');

    await expect(page.getByRole('heading', { name: 'Cette page n’existe pas' })).toBeVisible();
  });
});
