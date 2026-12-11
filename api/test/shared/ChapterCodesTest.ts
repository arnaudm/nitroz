import assert from 'assert';

import { isRemedialChapter } from '../../app/shared/chapter-codes';

describe('chapter-codes', function () {
  describe('chapitre de rattrapage', function () {
    it('reconnaît le rang 0 suivi d’une lettre, dans toutes les matières', function () {
      for (const code of ['M0a', 'M0b', 'M0c', 'F0a', 'F0b', 'F0c', 'H0a', 'G0b', 'S0a', 'T0z']) {
        assert.ok(isRemedialChapter(code), code);
      }
    });

    it('ne reconnaît pas un chapitre du programme', function () {
      for (const code of ['M01', 'M09', 'M19', 'F01', 'G08', 'S17']) {
        assert.ok(!isRemedialChapter(code), code);
      }
    });

    it('ne reconnaît pas un code mal formé', function () {
      for (const code of ['M0A', 'm0a', 'M10', '', 'BILAN']) {
        assert.ok(!isRemedialChapter(code), code);
      }
    });
  });
});
