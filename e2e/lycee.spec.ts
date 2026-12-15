import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

import { createStudent } from './fixtures/accounts';
import { SessionPage } from './pages/session.page';
import { TodayPage } from './pages/today.page';

const audit = async (page: Page) => {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  expect(results.violations).toEqual([]);
};

const TRACK = '2nde-2026-2027';

// La 2nde (US-71) : la SES et la SNT, dans leur couleur, en sombre comme en clair.
// Le parcours peut être fermé à l'inscription : l'élève est créé directement en base.
test.describe('la 2nde', () => {
  for (const theme of ['sombre', 'clair'] as const) {
    test(`une fiche de SES et une feuille de SNT, sans violation en ${theme}`, async ({ page }) => {
      if (theme === 'clair') {
        await page.addInitScript(() => localStorage.setItem('nitroz-theme', 'light'));
      }
      const { token } = await createStudent({
        track: TRACK,
        onboarded: true,
        progress: [
          { chapter: 'C01', stars: 1, nextKind: 'worksheet2', dueInDays: 2 },
          { chapter: 'N02', stars: 1, nextKind: 'worksheet2', dueInDays: 2 },
        ],
      });
      const today = new TodayPage(page);
      await today.loginWith(token);
      await expect(today.heading).toBeVisible();

      await page.getByRole('link', { name: 'Mes chapitres' }).click();
      await expect(page.getByRole('link', { name: /^C01/ })).toBeVisible();
      await expect(page.getByRole('link', { name: /^N02/ })).toBeVisible();
      await audit(page);

      await page.goto('/chapitre/C01/cours');
      await expect(page).toHaveTitle(/^C01 · Fiche de cours/);
      await audit(page);

      const started = await page.request.post('/api/study-sessions', {
        data: { chapter: 'N01', origin: 'chosen' },
      });
      expect(started.ok()).toBe(true);
      const { id } = (await started.json()) as { id: number };
      await page.request.post(`/api/study-sessions/${id}/lesson-read`);
      await page.goto('/chapitre/N01/seance/feuille-1');
      await expect(new SessionPage(page).currentStep).toContainText('Exercices');
      await audit(page);
    });
  }
});
