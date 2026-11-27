import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

import { createParentNotice } from './fixtures/accounts';

const audit = async (page: import('@playwright/test').Page) => {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  expect(results.violations).toEqual([]);
};

test.describe('famille', () => {
  test('le parent prévenu donne son accord, et le lien ne sert qu’une fois', async ({ page }) => {
    const { invitation } = await createParentNotice();

    await page.goto(`/invitation/${invitation}`);
    await expect(
      page.getByRole('heading', { name: 'Léo a créé son compte pour réviser sa 3ème' }),
    ).toBeVisible();
    await audit(page);
    await page.getByRole('button', { name: 'Je suis d’accord' }).click();

    await expect(page).toHaveURL(/\/famille$/);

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
});
