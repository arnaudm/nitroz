import { http, HttpResponse } from 'msw';

import type { Me } from '@/features/accounts/types';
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

export const aStudent = (overrides: Partial<Me> = {}): Me => ({
  id: 1,
  role: 'student',
  firstName: 'Léo',
  avatar: null,
  onboarded: false,
  ...overrides,
});

// Document de problème, comme igo le renvoie
export const problem = (
  status: number,
  type: string,
  errors?: { path: string; code?: string; message: string }[],
) => HttpResponse.json({ type, title: 'Problem', status, errors }, { status });

// Les handlers par défaut décrivent le cas nominal ; un test surcharge avec
// server.use() le seul cas qui le concerne.
export const handlers = [
  http.get('/api/tracks', () => HttpResponse.json({ tracks: [aTrack()] })),
  http.post('/api/accounts/signup', () => new HttpResponse(null, { status: 204 })),
  http.post('/api/accounts/login-links', () => new HttpResponse(null, { status: 204 })),
  http.post('/api/accounts/login/token', () => HttpResponse.json(aStudent())),
  http.post('/api/accounts/login/code', () => HttpResponse.json(aStudent())),
  http.get('/api/accounts/me', () => HttpResponse.json(aStudent())),
  http.post('/api/accounts/onboarding', () =>
    HttpResponse.json(aStudent({ avatar: 'fox', onboarded: true })),
  ),
];
