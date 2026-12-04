import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

import { createFollower, createStudent } from './fixtures/accounts';
import { HomePage } from './pages/home.page';
import { TodayPage } from './pages/today.page';

const audit = async (page: Page) => {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  expect(results.violations).toEqual([]);
};

const theme = (page: Page) => page.evaluate(() => document.documentElement.dataset.theme ?? null);

test.describe('affichage clair ou sombre', () => {
  test('passe en clair, s’en souvient au rechargement, et revient au sombre', async ({ page }) => {
    const refused: string[] = [];
    page.on('console', (msg) => {
      if (/Content Security Policy|Refused to/.test(msg.text())) {
        refused.push(msg.text());
      }
    });
    const home = new HomePage(page);
    await home.goto();
    await expect(home.subjects).toHaveCount(8);
    expect(await theme(page)).toBeNull();

    await page.getByRole('button', { name: 'Passer en affichage clair' }).click();
    expect(await theme(page)).toBe('light');

    // posé par le script en ligne, avant que l'application ne démarre
    await page.reload({ waitUntil: 'commit' });
    await page.waitForFunction(() => document.documentElement.dataset.theme === 'light');
    await expect(home.subjects).toHaveCount(8);
    await audit(page);
    expect(refused).toEqual([]);

    await page.getByRole('button', { name: 'Passer en affichage sombre' }).click();
    await page.reload();
    await expect(home.subjects).toHaveCount(8);
    expect(await theme(page)).toBeNull();
  });

  test('en clair, les écrans de l’élève et de l’adulte ne portent aucune violation', async ({
    page,
  }) => {
    await page.addInitScript(() => localStorage.setItem('nitroz-theme', 'light'));
    const { id, token } = await createStudent({
      onboarded: true,
      progress: [{ chapter: 'M01', stars: 1, nextKind: 'worksheet2', done: [1] }],
    });
    const today = new TodayPage(page);
    await today.loginWith(token);
    await expect(today.heading).toBeVisible();
    await audit(page);

    await page.goto('/chapitre/M01');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('M01');
    await audit(page);

    const follower = await createFollower(id, 'full');
    await page.context().clearCookies();
    await page.goto(`/connexion/lien/${follower.token}`);
    await page.getByRole('link', { name: 'Continuer' }).click();
    await expect(page.getByRole('heading', { name: 'La famille' })).toBeVisible();
    await audit(page);
  });

  test('l’icône n’est pas dans la séance, qui garde l’affichage choisi', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('nitroz-theme', 'light'));
    const { token } = await createStudent({ onboarded: true });
    const today = new TodayPage(page);
    await today.loginWith(token);
    await expect(page.getByRole('button', { name: 'Passer en affichage sombre' })).toBeVisible();

    await today.start.click();
    await expect(page).toHaveURL(/\/seance\/cours$/);
    await expect(page.getByRole('button', { name: /Passer en affichage/ })).toHaveCount(0);
    expect(await theme(page)).toBe('light');
    await audit(page);
  });
});
