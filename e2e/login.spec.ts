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

test.describe('connexion', () => {
  test('mène de l’accueil à la connexion, puis à la boîte mail', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'J’ai déjà un compte' }).click();
    await expect(page.getByRole('heading', { name: 'Se connecter' })).toBeVisible();

    // Une adresse inconnue reçoit la même réponse : on ne révèle pas qui a un compte
    await page.getByLabel('Adresse e-mail').fill(`personne-${Date.now()}@nitroz.test`);
    await page.getByRole('button', { name: 'Recevoir mon lien' }).click();

    await expect(page.getByRole('heading', { name: 'Regarde ta boîte mail' })).toBeVisible();
  });

  test('ne porte aucune violation d’accessibilité', async ({ page }) => {
    await page.goto('/connexion');
    await expect(page.getByRole('heading', { name: 'Se connecter' })).toBeVisible();

    await audit(page);
  });
});

test.describe('compte déjà connecté', () => {
  test('l’élève arrive dans son espace, et voit partout qu’il est connecté', async ({ page }) => {
    const { token } = await createStudent({ onboarded: true });
    await new TodayPage(page).loginWith(token);
    await expect(page).toHaveURL(/\/aujourdhui$/);

    await page.goto('/');
    await expect(page).toHaveURL(/\/aujourdhui$/);
    await page.goto('/connexion');
    await expect(page).toHaveURL(/\/aujourdhui$/);

    await page.goto('/mentions-legales');
    const header = page.getByRole('banner');
    await expect(header.getByRole('link', { name: 'Mon espace' })).toBeVisible();
    await expect(header.getByRole('link', { name: 'Créer mon compte' })).toHaveCount(0);
    await audit(page);

    await header.getByRole('link', { name: 'Mon espace' }).click();
    await expect(page).toHaveURL(/\/aujourdhui$/);

    // déconnecté, l'accueil redevient celui du visiteur
    await page.goto('/compte');
    await page.getByRole('button', { name: 'Me déconnecter' }).click();
    await expect(page.getByRole('link', { name: 'J’ai déjà un compte' })).toBeVisible();
    await expect(page).toHaveURL(/\/$/);
    await expect(header.getByRole('link', { name: 'Créer mon compte' })).toBeVisible();
  });

  test('l’adulte arrive dans l’espace famille', async ({ page }) => {
    const student = await createStudent({ onboarded: true });
    const { token } = await createFollower(student.id, 'encouragement');
    await page.goto(`/connexion/lien/${token}`);
    await expect(page.getByRole('banner').getByRole('link', { name: 'Mon espace' })).toBeVisible();
    await page.getByRole('link', { name: 'Continuer' }).click();
    await expect(page).toHaveURL(/\/famille$/);

    await page.goto('/inscription');
    await expect(page).toHaveURL(/\/famille$/);
  });
});
