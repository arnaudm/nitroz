import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

import { createParentNotice } from './fixtures/accounts';
import { TodayPage } from './pages/today.page';

const audit = async (page: import('@playwright/test').Page) => {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  expect(results.violations).toEqual([]);
};

test.describe('famille', () => {
  test('le parent prévenu donne son accord et voit où en est l’élève', async ({ page }) => {
    const { invitation } = await createParentNotice();

    await page.goto(`/invitation/${invitation}`);
    await expect(
      page.getByRole('heading', { name: 'Léo a créé son compte pour réviser sa 3ème' }),
    ).toBeVisible();
    await audit(page);
    await page.getByRole('button', { name: 'Je suis d’accord' }).click();

    await expect(page).toHaveURL(/\/famille$/);
    await expect(page.getByRole('heading', { name: 'La famille', level: 1 })).toBeVisible();
    const leo = page.getByRole('article', { name: 'Léo' });
    await expect(leo.getByText(/0 séance sur \d+/)).toBeVisible();
    await expect(leo.getByRole('heading', { name: 'Sa série' })).toBeVisible();
    await expect(leo.getByRole('heading', { name: 'Dernières séances' })).toBeVisible();
    await audit(page);

    // le lien a servi : le revoir dit qu'il suffit de se connecter
    await page.goto(`/invitation/${invitation}`);
    await expect(
      page.getByRole('heading', { name: 'Cette invitation a déjà servi' }),
    ).toBeVisible();
  });

  test('le parent qui n’est pas d’accord supprime le compte, après confirmation', async ({
    page,
  }) => {
    const { invitation } = await createParentNotice();
    await page.goto(`/invitation/${invitation}`);

    await page
      .getByRole('button', { name: 'Je ne suis pas d’accord : supprimer son compte' })
      .click();
    const dialog = page.getByRole('dialog', { name: 'Supprimer le compte de Léo ?' });
    await expect(dialog).toBeVisible();
    await dialog.getByRole('button', { name: 'Supprimer son compte' }).click();

    await expect(
      page.getByRole('heading', { name: 'Le compte de Léo est supprimé' }),
    ).toBeVisible();
    await page.goto(`/invitation/${invitation}`);
    await expect(page.getByRole('heading', { name: 'Ce lien ne marche plus' })).toBeVisible();
  });

  test('le parent prévoit une récompense', async ({ page }) => {
    const { invitation } = await createParentNotice();
    await page.goto(`/invitation/${invitation}`);
    await page.getByRole('button', { name: 'Je suis d’accord' }).click();

    await page.getByRole('link', { name: 'Récompenses' }).click();
    await expect(page.getByRole('heading', { name: 'Les récompenses de Léo' })).toBeVisible();
    await page.getByRole('button', { name: 'Choisir le film du soir' }).click();
    await page.getByRole('button', { name: 'Ajouter la récompense' }).click();
    await expect(page.getByText('Dans 10 séances, à la 10e')).toBeVisible();
    await audit(page);
  });

  test('l’élève voit la récompense prévue sur « Aujourd’hui »', async ({ page, browser }) => {
    const { student, invitation } = await createParentNotice();
    const adult = await browser.newPage();
    await adult.goto(`/invitation/${invitation}`);
    await adult.getByRole('button', { name: 'Je suis d’accord' }).click();
    await adult.getByRole('link', { name: 'Récompenses' }).click();
    await adult.getByRole('textbox', { name: 'La récompense' }).fill('Une sortie au cinéma');
    await adult.getByRole('button', { name: 'Ajouter la récompense' }).click();
    await expect(adult.getByText('Récompense ajoutée')).toBeVisible();
    await adult.close();

    await new TodayPage(page).loginWith(student.token);

    await expect(page.getByText('Une sortie au cinéma')).toBeVisible();
    await expect(page.getByText(/Une récompense de tes parents, dans 10 séances/)).toBeVisible();
  });

  test('l’espace famille ne défile pas horizontalement sur téléphone', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const { invitation } = await createParentNotice();
    await page.goto(`/invitation/${invitation}`);
    await page.getByRole('button', { name: 'Je suis d’accord' }).click();
    await expect(page.getByRole('article', { name: 'Léo' })).toBeVisible();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBe(0);
  });
});
