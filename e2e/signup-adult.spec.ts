import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

import { SignUpAdultPage } from './pages/signup-adult.page';

// Des adresses en .test : l'API n'y envoie jamais de mail, même avec un SMTP
const anAdult = () => `claire-${Date.now()}-${Math.floor(Math.random() * 1e6)}@nitroz.test`;

const audit = async (page: Page) => {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  expect(results.violations).toEqual([]);
};

test.describe('inscription du parent', () => {
  test('le visiteur choisit qui il est avant de donner quoi que ce soit', async ({ page }) => {
    await page.goto('/inscription');

    // rien n'est demandé tant que le visiteur n'a pas dit qui il est
    await expect(page.getByRole('textbox')).toHaveCount(0);
    await audit(page);

    await page.getByRole('link', { name: /Je suis un parent/ }).click();
    await expect(page).toHaveURL(/\/inscription\/parent$/);
  });

  test('le parent crée son compte sans classe ni adresse de parent', async ({ page }) => {
    const form = new SignUpAdultPage(page);
    await form.goto();
    await expect(form.submit).toBeDisabled();

    // ce que l'élève donne et que le parent n'a pas à donner
    await expect(page.getByRole('radio')).toHaveCount(0);
    await expect(page.getByLabel(/adresse e-mail d’un parent/i)).toHaveCount(0);
    await audit(page);

    const email = anAdult();
    await form.fill('Claire', email);
    await form.submit.click();

    await expect(form.checkEmail).toBeVisible();
    await expect(page.getByText(email)).toBeVisible();
    await audit(page);
  });

  test('le lien d’ami mène à l’inscription élève, sans poser la question', async ({ page }) => {
    await page.goto('/inscription?ami=INCONNU');

    await expect(page).toHaveURL(/\/inscription\/eleve/);
    await expect(page.getByLabel('Ton prénom')).toBeVisible();
  });

  test('le formulaire tient sur un téléphone', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const form = new SignUpAdultPage(page);
    await form.goto();
    await expect(form.heading).toBeVisible();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(overflow).toBe(false);
  });
});
