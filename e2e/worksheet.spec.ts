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
  await expect(session.currentStep).toContainText('Exercices');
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

  test('un vrai/faux se coche en boutons ronds, au clavier comme à la souris', async ({ page }) => {
    const { token } = await createStudent({ onboarded: true });
    const session = new SessionPage(page);
    const today = new TodayPage(page);
    await today.loginWith(token);
    await expect(today.start).toBeVisible();
    const started = await page.request.post('/api/study-sessions', {
      data: { chapter: 'H01', origin: 'chosen' },
    });
    const { id } = (await started.json()) as { id: number };
    await page.request.post(`/api/study-sessions/${id}/lesson-read`);
    await page.goto('/chapitre/H01/seance/feuille-1');
    const vrai = session.option('a) La Première Guerre mondiale commence en 1916. : Vrai');
    const faux = session.option('a) La Première Guerre mondiale commence en 1916. : Faux');

    await vrai.click();
    await expect(vrai).toBeChecked();
    const saved = page.waitForResponse(
      (r) =>
        r.url().includes('/answers/H01-f1-ex3-a') && r.request().postData() === '{"value":[1]}',
    );
    await page.keyboard.press('ArrowRight');
    await expect(faux).toBeChecked();
    await expect(vrai).not.toBeChecked();
    expect((await saved).ok()).toBe(true);
    await page.keyboard.press('Tab');
    await expect(
      session.option(
        "b) Pendant la guerre, des femmes travaillent dans les usines d'armement. : Vrai",
      ),
    ).toBeFocused();

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    expect(results.violations).toEqual([]);
  });

  test('un champ « formule » écrit un indice avec la barre, au toucher et au clavier', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const { token } = await createStudent({ onboarded: true });
    const session = new SessionPage(page);
    const today = new TodayPage(page);
    await today.loginWith(token);
    await expect(today.start).toBeVisible();
    const started = await page.request.post('/api/study-sessions', {
      data: { chapter: 'S02', origin: 'chosen' },
    });
    const { id } = (await started.json()) as { id: number };
    await page.request.post(`/api/study-sessions/${id}/lesson-read`);
    await page.goto('/chapitre/S02/seance/feuille-1');
    const field = session.field('a) Rouler en voiture à essence :');
    const toolbar = page.getByRole('toolbar', { name: 'Exposants et indices' });

    await field.click();
    await expect(toolbar).toBeVisible();
    await field.pressSequentially('CO');
    await toolbar.getByRole('button', { name: 'Indice', exact: true }).click();
    await expect(field).toBeFocused();
    const saved = page.waitForResponse(
      (r) =>
        r.url().includes('/answers/S02-f1-ex3-a') &&
        r.request().postData() === JSON.stringify({ value: 'CO₂' }),
    );
    await field.pressSequentially('2');
    await expect(field).toHaveValue('CO₂');
    expect((await saved).ok()).toBe(true);

    // la barre ouverte ne fait pas défiler la page, et passe l'audit
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBe(0);
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    expect(results.violations).toEqual([]);

    // Échap relâche l'indice ; au clavier, Tab entre dans la barre, Entrée rend le focus au champ
    await page.keyboard.press('Escape');
    await expect(toolbar.getByRole('button', { name: 'Indice', exact: true })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
    await page.keyboard.press('Tab');
    await expect(toolbar.getByRole('button', { name: 'Exposant', exact: true })).toBeFocused();
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Enter');
    await expect(field).toBeFocused();
    await expect(toolbar.getByRole('button', { name: 'Indice', exact: true })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    // la barre n'est qu'un arrêt : Tab en sort vers le champ suivant, « formule » lui aussi,
    // et seule sa barre à lui reste ouverte
    await page.keyboard.press('Escape');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await expect(session.field('b) Élever des vaches :')).toBeFocused();
    await expect(toolbar).toHaveCount(1);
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
