import { http, HttpResponse } from 'msw';

import type { Track } from '@/features/tracks/types';

export const aTrack = (overrides: Partial<Track> = {}): Track => ({
  code: '3eme-2026-2027',
  name: '3ème, 2026-2027',
  exam: 'Brevet 2027',
  subjects: [
    {
      code: 'maths',
      name: 'Mathématiques',
      chapters: [
        { code: 'M01', name: 'Relatifs, fractions, priorités opératoires' },
        { code: 'M02', name: 'Puissances, notation scientifique' },
      ],
    },
    {
      code: 'francais',
      name: 'Français',
      chapters: [{ code: 'F01', name: 'Classes de mots' }],
    },
  ],
  ...overrides,
});

// Les handlers par défaut décrivent le cas nominal ; un test surcharge avec
// server.use() le seul cas qui le concerne.
export const handlers = [http.get('/api/tracks', () => HttpResponse.json({ tracks: [aTrack()] }))];
