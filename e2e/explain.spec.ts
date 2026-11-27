import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

import { createStudent } from './fixtures/accounts';
import { TodayPage } from './pages/today.page';

test.describe('explications et autre matière', () => {
  test('choisit une autre matière que celle proposée et la lance', async ({ page }) => {
    const { token } = await createStudent({ onboarded: true });
    const today = new TodayPage(page);
    await today.loginWith(token);

    await page.getByRole('link', { name: 'Plutôt une autre matière ?' }).click();
    await expect(page.getByRole('heading', { name: 'Quelle matière ?' })).toBeVisible();
    await page.getByRole('button', { name: /Français/ }).click();
    await expect(page.getByText('Un autre chapitre de Français')).toBeVisible();

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    expect(results.violations).toEqual([]);

    await page.getByRole('button', { name: 'Lancer la séance' }).click();
    await expect(page).toHaveURL(/\/seance$/);
    await expect(page.getByRole('heading', { name: /^F01 · / })).toBeVisible();
  });
});
