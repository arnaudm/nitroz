import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

import { SignUpPage } from './pages/signup.page';

// Des adresses en .test : l'API n'y envoie jamais de mail, même avec un SMTP
const someone = () => {
  const id = `${Date.now()}-${Math.floor(Math.random() * 1e6)}`;
  return {
    firstName: 'Léo',
    email: `leo-${id}@nitroz.test`,
    parentEmail: `parent-${id}@nitroz.test`,
  };
};

const audit = async (page: import('@playwright/test').Page) => {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  expect(results.violations).toEqual([]);
};

test.describe('inscription', () => {
  test('crée le compte et attend le lien du mail', async ({ page }) => {
    const signUp = new SignUpPage(page);
    await signUp.goto();
    await expect(page.getByText('3ème, 2026-2027')).toBeVisible();
    await expect(signUp.submit).toBeDisabled();

    const person = someone();
    await signUp.fill(person);
    await signUp.submit.click();

    await expect(signUp.checkEmail).toBeVisible();
    await expect(page.getByText(person.email)).toBeVisible();
    await expect(page.getByText(person.parentEmail)).toBeVisible();
  });

  test('ouvre « Tes données » sans perdre le formulaire', async ({ page }) => {
    const signUp = new SignUpPage(page);
    await signUp.goto();
    await signUp.firstName.fill('Léo');

    await signUp.dataNoticeLink.click();
    await expect(signUp.dataNotice).toBeVisible();
    await signUp.closeDataNotice.click();

    await expect(signUp.dataNotice).toBeHidden();
    await expect(signUp.firstName).toHaveValue('Léo');
  });
});

test.describe('accessibilité', () => {
  test('l’inscription et la boîte mail ne portent aucune violation', async ({ page }) => {
    const signUp = new SignUpPage(page);
    await signUp.goto();
    await expect(page.getByText('3ème, 2026-2027')).toBeVisible();
    await audit(page);

    await signUp.dataNoticeLink.click();
    await expect(signUp.dataNotice).toBeVisible();
    await audit(page);
    await signUp.closeDataNotice.click();

    await signUp.fill(someone());
    await signUp.submit.click();
    await expect(signUp.checkEmail).toBeVisible();
    await audit(page);
  });
});
