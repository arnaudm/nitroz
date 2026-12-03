import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

import { createFollower, createStudent } from './fixtures/accounts';
import { TodayPage } from './pages/today.page';

const audit = async (page: Page) => {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  expect(results.violations).toEqual([]);
};

const loginWith = async (page: Page, token: string) => {
  await page.goto(`/connexion/lien/${token}`);
  await page.getByRole('link', { name: 'Continuer' }).click();
};

test.describe('suivre un élève', () => {
  test('l’élève invite un adulte en encouragement depuis « Ma famille »', async ({ page }) => {
    const { token } = await createStudent({ onboarded: true });
    await new TodayPage(page).loginWith(token);

    await page.getByRole('link', { name: 'Mes réglages' }).click();
    await page.getByRole('link', { name: /Ma famille/ }).click();
    await expect(page.getByRole('heading', { name: 'Ta famille' })).toBeVisible();
    await page
      .getByRole('textbox', { name: 'Son adresse e-mail' })
      .fill(`mamie-${Date.now()}@nitroz.test`);
    await page.getByRole('radio', { name: 'Encouragement' }).check();
    await page.getByRole('button', { name: 'Envoyer l’invitation' }).click();

    await expect(page.getByText(/Invitation envoyée à mamie-/)).toBeVisible();
    await expect(page.getByText('invitation envoyée', { exact: true })).toBeVisible();
    await audit(page);
  });

  test('un adulte en encouragement lit le cours d’un chapitre commencé, sans les notes', async ({
    page,
  }) => {
    const student = await createStudent({
      onboarded: true,
      progress: [{ chapter: 'M01', stars: 1, nextKind: 'worksheet2', dueInDays: 2 }],
    });
    const { token } = await createFollower(student.id, 'encouragement');
    await loginWith(page, token);

    await expect(page).toHaveURL(/\/famille$/);
    const leo = page.getByRole('article', { name: 'Léo' });
    await expect(leo.getByRole('heading', { name: 'Sa série' })).toBeVisible();
    await expect(leo.getByText('Où ça bloque')).toHaveCount(0);
    await expect(page.getByRole('link', { name: /Récompenses/ })).toHaveCount(0);
    await audit(page);

    await leo.getByRole('link', { name: /M01 · Calculs de base/ }).click();
    await expect(page.getByText('Fiche de cours', { exact: true }).first()).toBeVisible();
    await expect(
      page.getByText('Le corrigé de la feuille 1 s’affichera quand Léo l’aura faite.'),
    ).toBeVisible();
    await audit(page);
  });

  test('un adulte lit la feuille corrigée d’une feuille faite : les réponses dans les champs', async ({
    page,
  }) => {
    const student = await createStudent({
      onboarded: true,
      progress: [{ chapter: 'M01', stars: 1, nextKind: 'worksheet2', dueInDays: 2, done: [1] }],
    });
    const { token } = await createFollower(student.id, 'encouragement');
    await loginWith(page, token);

    await page
      .getByRole('link', { name: /M01 · Calculs de base/ })
      .first()
      .click();
    await page.getByText('Corrigé de la feuille 1', { exact: true }).click();
    const sheet = page.getByRole('article').filter({ hasText: 'Feuille d’exercices 1, corrigée' });
    await expect(sheet.getByText('Corrigé de l’exercice 1')).toBeVisible();
    // la réponse attendue dans le champ : « -24 » tel qu'écrit dans le corrigé
    await expect(sheet.getByText('-24', { exact: true }).first()).toHaveClass(/attendue/);
    // une zone : son « Attendu », sur ses lignes
    await expect(sheet.getByText('Attendu :').first()).toBeVisible();
    await expect(sheet.getByText('Erreurs fréquentes à surveiller')).toBeVisible();
    await expect(
      page.getByText('Le corrigé de la feuille 2 s’affichera quand Léo l’aura faite.'),
    ).toBeVisible();
    await audit(page);
  });

  test('un adulte en suivi complet prévoit une récompense et voit le détail', async ({ page }) => {
    const student = await createStudent({
      onboarded: true,
      progress: [{ chapter: 'M01', stars: 1, nextKind: 'worksheet2', dueInDays: 2 }],
    });
    const { token } = await createFollower(student.id, 'full');
    await loginWith(page, token);

    await expect(page.getByText(/sur la cible/)).toBeVisible();
    await page.getByRole('link', { name: 'Récompenses' }).click();
    await expect(page.getByRole('heading', { name: 'Les récompenses de Léo' })).toBeVisible();
    await page.getByRole('button', { name: 'Choisir le film du soir' }).click();
    await page.getByRole('button', { name: 'Ajouter la récompense' }).click();
    await expect(page.getByText('Dans 10 séances, à la 10e')).toBeVisible();
    await audit(page);

    await page.getByRole('link', { name: 'Famille', exact: true }).click();
    await page.getByRole('link', { name: 'Voir le détail des essais' }).click();
    await expect(page.getByRole('heading', { name: 'Léo, en détail' })).toBeVisible();
    await audit(page);

    await page.getByRole('link', { name: 'Invités' }).click();
    await expect(page.getByRole('heading', { name: 'Qui suit Léo' })).toBeVisible();
    await audit(page);
  });

  test('l’élève voit la récompense prévue sur « Aujourd’hui »', async ({ page, browser }) => {
    const student = await createStudent({ onboarded: true });
    const { token: adultToken } = await createFollower(student.id, 'full');
    const adult = await browser.newPage();
    await loginWith(adult, adultToken);
    await adult.getByRole('link', { name: 'Récompenses' }).click();
    await adult.getByRole('textbox', { name: 'La récompense' }).fill('Une sortie au cinéma');
    await adult.getByRole('button', { name: 'Ajouter la récompense' }).click();
    await expect(adult.getByText('Récompense ajoutée')).toBeVisible();
    await adult.close();

    await new TodayPage(page).loginWith(student.token);

    await expect(page.getByText('Une sortie au cinéma')).toBeVisible();
    await expect(page.getByText(/Une récompense de tes parents, dans 10 séances/)).toBeVisible();
  });
});

test.describe('pages légales', () => {
  test('les mentions, « Tes données » et une page introuvable ne portent aucune violation', async ({
    page,
  }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'Mentions légales' }).click();
    await expect(page.getByRole('heading', { name: 'Mentions légales' })).toBeVisible();
    await audit(page);

    await page.getByRole('link', { name: 'Confidentialité' }).click();
    await expect(page.getByRole('heading', { name: 'Tes données', level: 1 })).toBeVisible();
    await audit(page);

    await page.goto('/une-page-qui-n-existe-pas');
    await expect(page.getByRole('heading', { name: 'Cette page n’existe pas' })).toBeVisible();
    await audit(page);
    await page.getByRole('link', { name: 'Retour à l’accueil' }).click();
    await expect(page).toHaveURL(/\/$/);
  });
});
