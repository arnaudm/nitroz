import { dev } from '@igojs/server';
import assert from 'assert';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import { serialize } from '../../../app/features/tracks/tracks.dto';
import { getTrack, readCycle } from '../../../app/features/tracks/tracks.service';

dev.test();

const agent = dev.agent;

describe('api/tracks', function () {
  describe('GET /api/tracks', function () {
    it('liste les parcours ouverts, avec leurs matières et leurs chapitres', async () => {
      const res = await agent.get('/api/tracks');

      assert.strictEqual(res.statusCode, 200);
      const track = res.data.tracks.find((t: { code: string }) => t.code === '3eme-2026-2027');
      assert.ok(track);
      assert.strictEqual(track.name, '3ème, 2026-2027');
      assert.strictEqual(track.programme, '3ème');
      assert.strictEqual(track.cycle, 'college');
      assert.strictEqual(track.exam, 'Brevet 2027');
      assert.strictEqual(track.subjects.length, 8);

      const maths = track.subjects[0];
      assert.strictEqual(maths.code, 'maths');
      assert.deepStrictEqual(maths.chapters[0], {
        code: 'M01',
        name: 'Relatifs, fractions, priorités opératoires',
      });
    });

    it('coupe le nom du chapitre avant ses précisions', async () => {
      const res = await agent.get('/api/tracks');

      const third = res.data.tracks.find((t: { code: string }) => t.code === '3eme-2026-2027');
      const maths = third.subjects[0];
      const m05 = maths.chapters.find((c: { code: string }) => c.code === 'M05');
      assert.strictEqual(m05.name, 'Calcul littéral');
    });

    it('sert le cycle du parcours, qui dit au site à qui il parle', async () => {
      const res = await agent.get('/api/tracks');

      const cm1 = res.data.tracks.find((t: { code: string }) => t.code === 'cm1-2026-2027');
      assert.ok(cm1, 'le CM1 est ouvert');
      assert.strictEqual(cm1.cycle, 'primaire');
      assert.strictEqual(cm1.exam, '');
    });

    it('ne sert pas les matières sans chapitre', async () => {
      // le CM1 ouvre les maths et le français : les huit autres matières ne sont pas servies
      const cm1 = getTrack('cm1-2026-2027')!;
      assert.strictEqual(cm1.subjects.length, 10);

      assert.deepStrictEqual(
        serialize(cm1).subjects.map((s) => s.code),
        ['maths', 'francais'],
      );
    });
  });
});

const url = (name: string) => `/api/tracks/3eme-2026-2027/chapters/F15/figures/${name}`;

describe('api/tracks figures', function () {
  it('sert une image d’une fiche à un compte connecté', async () => {
    const res = await agent.get(url('delacroix-liberte.jpg'), { session: { userId: 1 } });

    assert.strictEqual(res.statusCode, 200);
  });

  it('refuse un nom qui sortirait du dossier', async () => {
    const res = await agent.get(url('..%2F..%2Fparcours.md'), { session: { userId: 1 } });

    assert.strictEqual(res.statusCode, 404);
  });

  it('répond 401 sans session', async () => {
    const res = await agent.get(url('delacroix-liberte.jpg'));

    assert.strictEqual(res.statusCode, 401);
  });

  describe('un parcours de lycée', function () {
    it('lit son cycle et sert la SES et la SNT quand il en a', () => {
      const root = fs.mkdtempSync(path.join(os.tmpdir(), 'parcours-'));
      fs.mkdirSync(path.join(root, '2nde-test'));
      fs.writeFileSync(
        path.join(root, '2nde-test', 'parcours.md'),
        '---\nnom: 2nde, 2026-2027\nprogramme: 2nde\ncycle: lycee\ndate-fin: 2027-07-03\nouvert: non\n---\n',
      );
      fs.writeFileSync(path.join(root, '2nde-test', 'ses.md'), '| C01 | Les économistes |\n');
      fs.writeFileSync(path.join(root, '2nde-test', 'snt.md'), '| N01 | Python |\n');
      const before = process.env.CHAPTERS_DIR;
      process.env.CHAPTERS_DIR = root;
      try {
        const track = getTrack('2nde-test');

        assert.strictEqual(track?.cycle, 'lycee');
        assert.deepStrictEqual(
          track && serialize(track).subjects.map((s) => [s.code, s.name, s.chapters[0].code]),
          [
            ['ses', 'SES', 'C01'],
            ['snt', 'SNT', 'N01'],
          ],
        );
      } finally {
        if (before === undefined) {
          delete process.env.CHAPTERS_DIR;
        } else {
          process.env.CHAPTERS_DIR = before;
        }
        fs.rmSync(root, { recursive: true });
      }
    });
  });

  describe('un parcours sans examen', function () {
    it('lit sa classe et la fin de l’année, qui borne sa trajectoire', () => {
      const root = fs.mkdtempSync(path.join(os.tmpdir(), 'parcours-'));
      fs.mkdirSync(path.join(root, '4eme-test'));
      fs.writeFileSync(
        path.join(root, '4eme-test', 'parcours.md'),
        '---\nnom: 4ème, 2026-2027\nprogramme: 4ème\ndate-fin: 2027-07-03\nouvert: non\n---\n',
      );
      const before = process.env.CHAPTERS_DIR;
      process.env.CHAPTERS_DIR = root;
      try {
        const track = getTrack('4eme-test');

        assert.strictEqual(track?.programme, '4ème');
        // sans « cycle », un parcours est du collège : les parcours existants ne changent pas
        assert.strictEqual(track?.cycle, 'college');
        assert.strictEqual(readCycle('x', 'primaire'), 'primaire');
        // une valeur inconnue ne passe pas pour du primaire
        assert.strictEqual(readCycle('x', 'Primaire'), 'college');
        assert.strictEqual(readCycle('x', 'lycee'), 'lycee');
        assert.strictEqual(readCycle('x', 'lycée'), 'college');
        assert.strictEqual(readCycle('x', 'lycees'), 'college');
        assert.strictEqual(track?.exam, '');
        assert.strictEqual(track?.examDate, null);
        assert.strictEqual(track?.endDate, '2027-07-03');
        assert.strictEqual(track?.open, false);
      } finally {
        if (before === undefined) {
          delete process.env.CHAPTERS_DIR;
        } else {
          process.env.CHAPTERS_DIR = before;
        }
        fs.rmSync(root, { recursive: true });
      }
    });
  });
});
