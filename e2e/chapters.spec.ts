import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

import { createStudent } from './fixtures/accounts';
import { TodayPage } from './pages/today.page';

const audit = async (page: Page) => {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  expect(results.violations).toEqual([]);
};

test.describe('mes chapitres', () => {
  test('invite aux séances du jour tant que rien n’est commencé', async ({ page }) => {
    const { token } = await createStudent({ onboarded: true });
    await new TodayPage(page).loginWith(token);

    await page.getByRole('link', { name: 'Mes chapitres' }).click();

    await expect(page.getByText(/apparaissent ici dès ta première séance/)).toBeVisible();
  });

  test('retrouve un chapitre commencé, ses étoiles et sa prochaine étape', async ({ page }) => {
    const { token } = await createStudent({
      onboarded: true,
      progress: [{ chapter: 'M01', stars: 1, nextKind: 'worksheet2', dueInDays: 2 }],
    });
    await new TodayPage(page).loginWith(token);
    await page.getByRole('link', { name: 'Mes chapitres' }).click();

    await expect(page.getByText('Feuille 2, dans 2 jours')).toBeVisible();
    await audit(page);
  });
});
