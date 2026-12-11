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
  test('corrige, fait corriger sur place les questions à revoir, puis mène au corrigé', async ({
    page,
  }) => {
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

    // les questions à revoir se corrigent sur le résultat, sans changer de page
    await expect(page).toHaveURL(/\/seance\/resultat-1$/);
    await expect(page.getByText('Essai 1 sur 3')).toBeVisible();
    const boxes = session.lesson.getByRole('textbox');
    await expect(boxes.nth(5)).toHaveValue('26');
    await expect(boxes.nth(5)).toHaveAttribute('readonly');
    await expect(boxes.nth(0)).toHaveValue('999');
    await expect(page.getByRole('button', { name: 'Valider mes corrections' })).toBeHidden();
    await boxes.nth(0).fill(M01_F1[0]!);
    // une correction en cours survit à un rechargement
    await expect(page.getByRole('button', { name: 'Valider mes corrections' })).toBeVisible();
    await page.waitForResponse((r) => r.url().includes('/answers/') && r.ok());
    await page.reload();
    await expect(boxes.nth(0)).toHaveValue(M01_F1[0]!);
    for (const i of [1, 2, 3]) {
      await boxes.nth(i).fill(M01_F1[i]!);
    }
    await page.getByRole('button', { name: 'Valider mes corrections' }).click();

    await expect(page).toHaveURL(/\/seance\/resultat-1$/);
    await expect(page.getByText('4 questions de plus sont justes.')).toBeVisible();
    await expect(page.getByText('Feuille réussie !')).toBeVisible();
    await expect(page.getByText('100 %')).toBeVisible();
    await page.getByRole('button', { name: 'Voir le corrigé' }).click();
    await expect(session.currentStep).toContainText('Corrigé');
    await expect(page.getByText('Feuille d’exercices 1, corrigée')).toBeVisible();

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
    await expect(page.getByText('Tu peux encore corriger les questions en orange.')).toBeVisible();
    const wrong = session.lesson.getByRole('textbox', { name: /à revoir, modifiable$/ });
    await expect(wrong).toHaveValue('999');
    // cliquer dans le champ à revoir le montre prêt à être corrigé, comme sur la feuille
    await expect(wrong).toHaveCSS('outline-style', 'none');
    await wrong.click();
    await expect(wrong).toHaveCSS('outline-style', 'solid');
    await wrong.fill(M01_F1[0]!);
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    expect(results.violations).toEqual([]);
    await page.getByRole('button', { name: 'Valider mes corrections' }).click();

    await expect(page.getByText('Une question de plus est juste.')).toBeVisible();
    await expect(page.getByText('100 %')).toBeVisible();
    await page.getByRole('button', { name: 'Voir le corrigé' }).click();
    await page.getByRole('button', { name: 'Terminer la séance' }).click();
    await expect(page.getByRole('heading', { name: 'Feuille réussie : 1re étoile' })).toBeVisible();
  });

  // Trois essais perdus sur la feuille 1 : le bilan propose alors de souffler (US-62).
  // Un essai se rejoue en corrigeant une question à revoir — toujours faux.
  const failThreeAttempts = async (page: Page) => {
    const session = await toWorksheet(page);
    await fill(session, [0, 1, 2, 3]);
    await session.submit.click();
    const boxes = session.lesson.getByRole('textbox');
    for (const attempt of [1, 2]) {
      await expect(page.getByText(`Essai ${attempt} sur 3`)).toBeVisible();
      await boxes.nth(0).fill(`99${attempt}`);
      await page.getByRole('button', { name: 'Valider mes corrections' }).click();
      await expect(page.getByText('Pas de question de plus juste cette fois.')).toBeVisible();
    }
    await page.getByRole('button', { name: 'Voir le corrigé' }).click();
    await page.getByRole('button', { name: 'Terminer la séance' }).click();
  };

  test('un chapitre qui résiste se met de côté depuis le bilan (US-62)', async ({ page }) => {
    await failThreeAttempts(page);

    await expect(page).toHaveURL(/\/chapitre\/M01\/seance\/bilan$/);
    await expect(page.getByText('Ce chapitre résiste.')).toBeVisible();
    // la suite n'est plus annoncée : c'est le choix qui la décide (la mascotte absente et
    // l'absence de note se vérifient sur summary-page.test.tsx)
    await expect(page.getByText(/Prochaine étape pour ce chapitre/)).toBeHidden();
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    expect(results.violations).toEqual([]);

    await page.getByRole('button', { name: 'J’y reviens plus tard' }).click();

    await expect(
      page.getByText('D’accord. On le remettra dans tes séances plus tard.'),
    ).toBeVisible();
    await page.goto('/chapitres');
    await expect(page.getByText('Tu y reviendras plus tard')).toBeVisible();
  });

  test('le bilan d’un chapitre qui résiste tient à 390 px', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await failThreeAttempts(page);

    await expect(page.getByText('Ce chapitre résiste.')).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(overflow).toBe(false);
  });

  test('le corrigé et le bilan ne portent aucune violation d’accessibilité', async ({ page }) => {
    const session = await toWorksheet(page);
    await fill(session, [0]);
    await session.submit.click();
    await page.getByRole('button', { name: 'Voir le corrigé' }).click();
    // la feuille corrigée : sa réponse, puis la réponse attendue ; l'explication sous l'exercice
    await expect(page.getByText('Feuille d’exercices 1, corrigée')).toBeVisible();
    const sheet = session.lesson;
    await expect(sheet.getByRole('textbox').first()).toHaveValue('999');
    await expect(sheet.getByText('Réponse : 17')).toBeVisible();
    await expect(sheet.getByText('Corrigé de l’exercice 1')).toBeVisible();
    await page.getByRole('link', { name: /« a\)/ }).click();
    await expect(sheet.getByRole('textbox').first()).toBeFocused();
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
