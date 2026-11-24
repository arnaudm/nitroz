import { dev } from '@igojs/server';
import assert from 'assert';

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

      const maths = res.data.tracks[0].subjects[0];
      const m05 = maths.chapters.find((c: { code: string }) => c.code === 'M05');
      assert.strictEqual(m05.name, 'Calcul littéral');
    });
  });
});
