import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

import { createStudent } from './fixtures/accounts';
import { SessionPage } from './pages/session.page';
import { TodayPage } from './pages/today.page';

// Les réponses de la feuille 1 de M01, dans l'ordre des champs ; null : zone hors note
const M01_F1 = [
  '17',
  '32',
  '14',
  '14',
  null,
  '26',
  '-4',
  '-10',
  '-4',
  '5',
  '-5',
  '0',
  '-24',
  '35',
  '4',
  '-7',
  '-30',
  '1',
  null,
  '-11',
  null,
  '-2',
  null,
];

const toWorksheet = async (page: Page) => {
  const { token } = await createStudent({ onboarded: true });
  const today = new TodayPage(page);
  const session = new SessionPage(page);
  await today.loginWith(token);
  await today.start.click();
  await session.read.click();
  await expect(session.submit).toBeVisible();
  return session;
};

// Remplit la feuille ; `wrong` : les rangs des champs où répondre faux
const fill = async (session: SessionPage, wrong: number[] = []) => {
  const boxes = await session.lesson.getByRole('textbox').all();
  for (const [i, box] of boxes.entries()) {
    const expected = M01_F1[i];
    await box.fill(expected === null ? 'mon calcul' : wrong.includes(i) ? '999' : expected);
  }
};

test.describe('correction', () => {
  test('corrige, fait reprendre les questions à revoir, puis mène au corrigé', async ({ page }) => {
    const session = await toWorksheet(page);
    await fill(session, [0, 1, 2, 3]);
    await session.submit.click();

    // 15 justes sur 19 corrigées
    await expect(session.currentStep).toContainText('Résultat');
    await expect(page.getByText('79 %')).toBeVisible();
    await expect(session.lesson.getByText('à revoir')).toHaveCount(4);
    // sans IA configurée, les rédactions et les calculs sont hors note, et c'est dit
    await expect(page.getByText(/n’ont pas pu être corrigées cette fois/)).toBeVisible();
    await expect(page.getByText('999').first()).toBeHidden();

    await expect(page).toHaveURL(/\/seance\/resultat$/);
    await page.getByRole('button', { name: 'Reprendre les 4 questions' }).click();

    await expect(session.currentStep).toContainText('Feuille');
    await expect(page).toHaveURL(/\/seance\/feuille-1$/);
    // la feuille validée n'est plus dans l'historique : Retour mène à la fiche
    await page.goBack();
    await expect(page).toHaveURL(/\/seance\/cours$/);
    await page.getByRole('link', { name: 'Retour à ma feuille' }).click();
    await expect(page.getByText('Reprends les 4 questions à revoir')).toBeVisible();
    const boxes = session.lesson.getByRole('textbox');
    // les justes sont gardées et verrouillées, les autres sont à refaire
    await expect(boxes.nth(5)).toHaveValue('26');
    await expect(boxes.nth(5)).toHaveAttribute('readonly');
    await expect(boxes.nth(0)).toHaveValue('');
    for (const i of [0, 1, 2, 3]) {
      await boxes.nth(i).fill(M01_F1[i]!);
    }
    await session.submit.click();

    await expect(page.getByText('Feuille réussie !')).toBeVisible();
    await expect(page.getByText('100 %')).toBeVisible();
    await page.getByRole('button', { name: 'Voir le corrigé' }).click();
    await expect(session.currentStep).toContainText('Corrigé');
    await expect(page.getByText('Corrigé de la feuille 1', { exact: true })).toBeVisible();

    await page.getByRole('button', { name: 'Terminer la séance' }).click();

    await expect(page).toHaveURL(/\/chapitre\/M01\/seance\/bilan$/);
    await expect(page.getByRole('heading', { name: 'Feuille réussie : 1re étoile' })).toBeVisible();
    await expect(page.getByText('1 séance sur')).toBeVisible();
    await expect(session.quit).toBeHidden();
    // le bilan se relit après un rechargement
    await page.reload();
    await expect(page.getByRole('heading', { name: 'Feuille réussie : 1re étoile' })).toBeVisible();

    await page.getByRole('link', { name: 'Voir ma deuxième séance' }).click();
    await expect(page).toHaveURL(/\/aujourdhui$/);
    await expect(page.getByText('Séance 1 · faite')).toBeVisible();
    // la série compte ce jour : l'en-tête le dit
    await expect(page.getByText('Ta série : 1 jour de révision d’affilée')).toBeAttached();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Bien joué, Léo. Encore une séance',
    );
  });

  test('une feuille réussie se corrige si on le veut, l’étoile reste gagnée', async ({ page }) => {
    const session = await toWorksheet(page);
    await fill(session, [0]);
    await session.submit.click();

    await expect(page.getByText('Feuille réussie !')).toBeVisible();
    await page.getByRole('button', { name: 'Corriger la question à revoir' }).click();

    await expect(page).toHaveURL(/\/seance\/feuille-1$/);
    await expect(page.getByText('Ta réponse d’avant : 999')).toBeVisible();
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    expect(results.violations).toEqual([]);
    await session.lesson.getByRole('textbox').nth(0).fill(M01_F1[0]!);
    await session.submit.click();

    await expect(page.getByText('Une question de plus est juste.')).toBeVisible();
    await expect(page.getByText('100 %')).toBeVisible();
    await page.getByRole('button', { name: 'Voir le corrigé' }).click();
    await page.getByRole('button', { name: 'Terminer la séance' }).click();
    await expect(page.getByRole('heading', { name: 'Feuille réussie : 1re étoile' })).toBeVisible();
  });

  test('le corrigé et le bilan ne portent aucune violation d’accessibilité', async ({ page }) => {
    const session = await toWorksheet(page);
    await fill(session);
    await session.submit.click();
    await page.getByRole('button', { name: 'Voir le corrigé' }).click();
    await expect(page.getByText('Corrigé de la feuille 1', { exact: true })).toBeVisible();
    const audit = async () =>
      expect(
        (
          await new AxeBuilder({ page })
            .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
            .analyze()
        ).violations,
      ).toEqual([]);
    await audit();

    await page.getByRole('button', { name: 'Terminer la séance' }).click();
    await expect(page.getByRole('heading', { name: /1re étoile/ })).toBeVisible();
    await audit();
  });

  test('le résultat ne porte aucune violation d’accessibilité', async ({ page }) => {
    const session = await toWorksheet(page);
    await fill(session, [0, 1, 2, 3]);
    await session.submit.click();
    await expect(page.getByText('79 %')).toBeVisible();

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();

    expect(results.violations).toEqual([]);

    // une réponse juste écrite autrement : l'élève la signale sans quitter le résultat
    await page.getByRole('button', { name: 'Je pense que ma réponse est juste' }).first().click();
    const dialog = page.getByRole('dialog', { name: 'Je pense que ma réponse est juste' });
    await expect(dialog).toBeVisible();
    // la page derrière la fenêtre est assombrie : l'audit porte sur la fenêtre
    const inDialog = await new AxeBuilder({ page })
      .include('dialog[open]')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    expect(inDialog.violations).toEqual([]);
    await dialog.getByRole('textbox').fill('J’ai écrit 17,0');
    await dialog.getByRole('button', { name: 'Envoyer' }).click();
    await expect(
      dialog.getByText('Merci, c’est envoyé. On corrige la fiche si besoin.'),
    ).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(page.getByText('79 %')).toBeVisible();
  });
});
