import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

import { createAdultWithoutStudent } from './fixtures/accounts';
import { AddChildPage } from './pages/add-child.page';

// le lien de connexion ouvre une page de confirmation, comme depuis un mail
const loginWith = async (page: Page, token: string) => {
  await page.goto(`/connexion/lien/${token}`);
  await page.getByRole('link', { name: 'Continuer' }).click();
};

const audit = async (page: Page) => {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  expect(results.violations).toEqual([]);
};

test.describe('le compte rattaché', () => {
  test('l’adulte crée son enfant, entre dans son espace, et revient au sien', async ({ page }) => {
    const adult = await createAdultWithoutStudent();
    await loginWith(page, adult.token);
    await expect(page).toHaveURL(/\/famille$/);

    // créer : ni adresse ni mot de passe à saisir
    await page.getByRole('link', { name: 'Ajouter un enfant' }).click();
    const form = new AddChildPage(page);
    await expect(form.heading).toBeVisible();
    await expect(page.getByRole('textbox', { name: /e-mail/i })).toHaveCount(0);
    await audit(page);

    await form.fill('Lila', '3ème', 'Chat');
    await form.submit.click();

    // on arrive sur l'espace de l'enfant, avec le repère qui dit de qui c'est l'espace
    await expect(page).toHaveURL(/\/aujourdhui$/);
    const back = page.getByRole('button', { name: /Vous êtes dans l’espace de Lila/ });
    await expect(back).toBeVisible();
    await audit(page);

    // revenir : l'adulte n'a jamais été déconnecté
    await back.click();
    await expect(page).toHaveURL(/\/famille$/);
    await expect(page.getByRole('heading', { name: 'La famille', level: 1 })).toBeVisible();
    await expect(back).toHaveCount(0);

    // l'enfant est suivi comme un élève, et son espace se rouvre depuis sa carte
    const lila = page.getByRole('article', { name: 'Lila' });
    await expect(lila).toBeVisible();
    await lila.getByRole('button', { name: 'Entrer dans son espace' }).click();
    await expect(page).toHaveURL(/\/aujourdhui$/);
    await expect(page.getByRole('button', { name: /Vous êtes dans l’espace de/ })).toBeVisible();
  });

  test('l’espace famille vide mène à la création d’un enfant', async ({ page }) => {
    const adult = await createAdultWithoutStudent();
    await loginWith(page, adult.token);
    await expect(page).toHaveURL(/\/famille$/);

    // le parent qui vient de s'inscrire ne suit personne : son geste suivant est là
    await expect(page.getByText('Vous ne suivez aucun élève pour l’instant.')).toBeVisible();
    await page.getByRole('link', { name: 'Ajouter un enfant' }).click();
    await expect(page).toHaveURL(/\/famille\/enfant\/nouveau$/);
  });

  test('l’espace famille reste celui de l’adulte pendant la bascule', async ({ page }) => {
    const adult = await createAdultWithoutStudent();
    await loginWith(page, adult.token);

    const form = new AddChildPage(page);
    await form.goto();
    await form.fill('Noé', '3ème', 'Panda');
    await form.submit.click();
    await expect(page).toHaveURL(/\/aujourdhui$/);

    // depuis l'espace de l'enfant, « Mon compte » revient à l'espace élève
    await page.goto('/compte');
    await expect(page).toHaveURL(/\/aujourdhui$/);
  });

  test('le formulaire tient sur un téléphone', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const adult = await createAdultWithoutStudent();
    await loginWith(page, adult.token);

    const form = new AddChildPage(page);
    await form.goto();
    await expect(form.heading).toBeVisible();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(overflow).toBe(false);
  });
});
