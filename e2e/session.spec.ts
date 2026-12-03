import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

import { createStudent } from './fixtures/accounts';
import { SessionPage } from './pages/session.page';
import { TodayPage } from './pages/today.page';

test.describe('séance', () => {
  test('lance la séance du jour, lit la fiche et passe à la feuille', async ({ page }) => {
    const refused: string[] = [];
    page.on('console', (msg) => {
      if (/Content Security Policy|Refused to/.test(msg.text())) {
        refused.push(msg.text());
      }
    });
    const { token } = await createStudent({ onboarded: true });
    const today = new TodayPage(page);
    const session = new SessionPage(page);
    await today.loginWith(token);

    await today.start.click();

    await expect(page).toHaveURL(/\/chapitre\/M01\/seance\/cours$/);
    await expect(page).toHaveTitle('Fiche de cours · M01 · Nitroz');
    await expect(session.currentStep).toContainText('Fiche de cours');
    await expect(session.heading('1. Les priorités opératoires')).toBeVisible();
    // les formules sont rendues par KaTeX, avec ses styles
    await expect(session.lesson.locator('.katex').first()).toBeVisible();

    await session.read.click();

    await expect(session.currentStep).toContainText('Exercices');
    await expect(page).toHaveURL(/\/chapitre\/M01\/seance\/feuille-1$/);
    const first = session.lesson.getByRole('textbox').first();
    await first.fill('17');

    // Retour ramène à la fiche, qui ramène à la feuille avec ce qui a été tapé
    await page.goBack();
    await expect(page).toHaveURL(/\/seance\/cours$/);
    await page.getByRole('link', { name: 'Retour à ma feuille' }).click();
    await expect(page).toHaveURL(/\/seance\/feuille-1$/);
    await expect(first).toHaveValue('17');
    // et le rechargement réaffiche la même étape
    await page.reload();
    await expect(first).toHaveValue('17');
    expect(refused).toEqual([]);
  });

  test('quitter garde la séance, à reprendre depuis aujourd’hui', async ({ page }) => {
    const { token } = await createStudent({ onboarded: true });
    const today = new TodayPage(page);
    const session = new SessionPage(page);
    await today.loginWith(token);
    await today.start.click();
    await expect(session.read).toBeVisible();

    await session.quit.click();

    await expect(page).toHaveURL(/\/aujourdhui$/);
    await page.getByRole('button', { name: 'Reprendre la séance' }).click();
    await expect(session.read).toBeVisible();
  });

  test('une autre séance en cours s’arrête seulement après confirmation', async ({ page }) => {
    const { token } = await createStudent({ onboarded: true });
    const today = new TodayPage(page);
    const session = new SessionPage(page);
    await today.loginWith(token);
    await expect(today.start).toBeVisible();
    // pendant ce temps, une autre séance démarre ailleurs (un autre onglet, un autre appareil)
    await page.request.post('/api/study-sessions', { data: { chapter: 'F01', origin: 'chosen' } });

    await today.start.click();

    const dialog = page.getByRole('dialog', { name: 'Une autre séance est en cours' });
    await expect(dialog).toBeVisible();
    await dialog.getByRole('button', { name: 'Lancer celle-ci' }).click();
    await expect(page).toHaveURL(/\/chapitre\/M01\/seance\/cours$/);
    await expect(
      session.heading('M01 · Calculs de base : priorités, relatifs, fractions'),
    ).toBeVisible();
  });

  test('une adresse sur un autre chapitre dit où est la séance, sans en changer', async ({
    page,
  }) => {
    const { token } = await createStudent({ onboarded: true });
    const today = new TodayPage(page);
    await today.loginWith(token);
    await today.start.click();
    await expect(new SessionPage(page).read).toBeVisible();

    await page.goto('/chapitre/M05/seance/cours');

    await expect(
      page.getByRole('heading', { name: 'Pas de séance sur ce chapitre' }),
    ).toBeVisible();
    await expect(page.getByText(/Ta séance en cours porte sur M01/)).toBeVisible();
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    expect(results.violations).toEqual([]);
    await page.getByRole('link', { name: 'Continuer le cours' }).click();
    await expect(page).toHaveURL(/\/chapitre\/M01\/seance\/cours$/);
  });

  test('la fiche ne porte aucune violation d’accessibilité', async ({ page }) => {
    const { token } = await createStudent({ onboarded: true });
    const today = new TodayPage(page);
    const session = new SessionPage(page);
    await today.loginWith(token);
    await today.start.click();
    await expect(session.read).toBeVisible();

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();

    expect(results.violations).toEqual([]);
  });

  test('sur grand écran, le plan de la fiche mène à ses parties', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    const { token } = await createStudent({ onboarded: true });
    const today = new TodayPage(page);
    const session = new SessionPage(page);
    await today.loginWith(token);
    await today.start.click();

    await session.outline.getByRole('link', { name: '3. Les fractions' }).click();

    await expect(session.heading('3. Les fractions')).toBeFocused();
    await expect(session.heading('3. Les fractions')).toBeInViewport();
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    expect(results.violations).toEqual([]);
  });

  test('ne défile pas horizontalement sur téléphone', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const { token } = await createStudent({ onboarded: true });
    const today = new TodayPage(page);
    const session = new SessionPage(page);
    await today.loginWith(token);
    await today.start.click();
    await expect(session.read).toBeVisible();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBe(0);
  });
});
