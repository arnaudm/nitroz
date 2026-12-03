import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

import { createStudent } from './fixtures/accounts';
import { TodayPage } from './pages/today.page';

const audit = async (page: Page) => {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  expect(results.violations).toEqual([]);
};

// Le code d'ami d'un élève, lu sur « Mes amis », depuis « Ma team »
const myCode = async (page: Page) => {
  await page
    .getByRole('navigation', { name: 'Menu' })
    .getByRole('link', { name: 'Ma team' })
    .click();
  await page.getByRole('link', { name: 'Inviter un ami' }).click();
  return (await page.getByText(/^[A-HJ-NP-Z2-9]{6}$/).textContent())!;
};

test.describe('les amis', () => {
  test('un élève ouvre le lien d’un ami, l’ajoute, et le retrouve dans ses amis', async ({
    browser,
    page,
  }) => {
    const leo = await createStudent({ onboarded: true });
    await new TodayPage(page).loginWith(leo.token);
    const code = await myCode(page);
    await expect(page.getByText('Pas encore d’amis ici.', { exact: false })).toBeVisible();
    await audit(page);

    // le visiteur est invité à créer son compte, avec le code dans l'inscription
    const visitorContext = await browser.newContext();
    const visitor = await visitorContext.newPage();
    await visitor.goto(`/ami/${code.toLowerCase()}`);
    await expect(
      visitor.getByRole('heading', { name: 'Léo t’invite à réviser sur Nitroz' }),
    ).toBeVisible();
    await audit(visitor);
    await visitor.getByRole('main').getByRole('link', { name: 'Créer mon compte' }).click();
    await expect(visitor.getByText('Tu rejoins Léo')).toBeVisible();
    await visitorContext.close();

    // un autre élève, connecté, l'ajoute
    const otherContext = await browser.newContext();
    const other = await otherContext.newPage();
    const zoe = await createStudent({ onboarded: true });
    await new TodayPage(other).loginWith(zoe.token);
    await other.goto(`/ami/${code}`);
    await other.getByRole('button', { name: 'Ajouter Léo à mes amis' }).click();
    await expect(other.getByRole('heading', { name: 'Léo et toi êtes amis.' })).toBeVisible();
    await audit(other);
    await other.getByRole('link', { name: 'Voir mes amis' }).click();
    await expect(other.getByRole('heading', { name: 'Tes amis (1)' })).toBeVisible();
    // dans « Ma team », la carte de Zoé, puis celle de Léo
    await other.getByRole('link', { name: '← Ma team' }).click();
    await expect(other.getByRole('heading', { name: 'Cette semaine' })).toBeVisible();
    await expect(other.getByRole('heading', { level: 3 })).toHaveText(['Léo', 'Léo']);
    await expect(other.getByText('Pas encore de séance cette semaine')).toHaveCount(2);
    await audit(other);
    await otherContext.close();

    await page.reload();
    await expect(page.getByRole('heading', { name: 'Tes amis (1)' })).toBeVisible();
    await page.getByRole('button', { name: 'Retirer Léo' }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Retirer' }).click();
    await expect(page.getByText('Pas encore d’amis ici.', { exact: false })).toBeVisible();
  });

  test('les onglets, le lien et le code tiennent sur un téléphone', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const leo = await createStudent({ onboarded: true });
    await new TodayPage(page).loginWith(leo.token);
    const overflow = () =>
      page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );

    await myCode(page);
    expect(await overflow()).toBe(0);
    await page.goto('/team');
    await expect(
      page.getByText('Ta team est vide pour l’instant.', { exact: false }),
    ).toBeVisible();
    expect(await overflow()).toBe(0);
  });
});
