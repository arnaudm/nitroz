import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

import { createStudent } from './fixtures/accounts';
import { SessionPage } from './pages/session.page';
import { TodayPage } from './pages/today.page';

// Un élève qui a lu la fiche de M01 et arrive sur la feuille 1
const toWorksheet = async (page: Page) => {
  const { token } = await createStudent({ onboarded: true });
  const today = new TodayPage(page);
  const session = new SessionPage(page);
  await today.loginWith(token);
  await today.start.click();
  await session.read.click();
  await expect(session.currentStep).toContainText('Feuille');
  return session;
};

test.describe('feuille', () => {
  test('garde les réponses au fil de la saisie, même après un rechargement', async ({ page }) => {
    const session = await toWorksheet(page);
    await expect(session.counter).toContainText('0 réponse sur');
    await expect(session.submit).toBeDisabled();

    await session.field('a) 5+3×4=').fill('17');
    await expect(session.counter).toContainText('1 réponse sur');
    // l'enregistrement part quand on s'arrête de taper
    await page.waitForResponse((r) => r.url().includes('/answers/M01-f1-ex1-a') && r.ok());
    await page.reload();

    await expect(session.field('a) 5+3×4=')).toHaveValue('17');
  });

  test('valide une feuille complète et passe au résultat', async ({ page }) => {
    const session = await toWorksheet(page);

    await session.fillAll();
    await expect(session.submit).toBeEnabled();
    await session.submit.click();

    await expect(session.currentStep).toContainText('Résultat');
  });

  test('ne porte aucune violation d’accessibilité', async ({ page }) => {
    await toWorksheet(page);

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();

    expect(results.violations).toEqual([]);
  });

  test('ne défile pas horizontalement sur téléphone', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await toWorksheet(page);

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBe(0);
  });
});
