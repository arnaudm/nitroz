import { http, HttpResponse } from 'msw';

import type { Me, Settings } from '@/features/accounts/types';
import type { Invitation } from '@/features/invitations/types';
import type { Today } from '@/features/today/types';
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
  email: 'leo@example.com',
  firstName: 'Léo',
  avatar: null,
  onboarded: false,
  reducedMotion: false,
  ...overrides,
});

export const aParent = (overrides: Partial<Me> = {}): Me =>
  aStudent({ id: 2, role: 'follower', email: 'parent@example.com', firstName: null, ...overrides });

export const someSettings = (overrides: Partial<Settings> = {}): Settings => ({
  firstName: 'Léo',
  avatar: 'fox',
  days: ['mon', 'tue', 'wed', 'thu', 'fri'],
  reducedMotion: false,
  ...overrides,
});

export const anInvitation = (overrides: Partial<Invitation> = {}): Invitation => ({
  student: { firstName: 'Léo', avatar: 'fox' },
  access: 'full',
  consent: true,
  byStudent: true,
  ...overrides,
});

export const aToday = (overrides: Partial<Today> = {}): Today => ({
  firstName: 'Léo',
  date: '2026-11-24',
  week: { done: 0, planned: 10 },
  sessions: [
    {
      status: 'todo',
      kind: 'new',
      chapter: {
        code: 'M01',
        title: 'Calculs de base : priorités, relatifs, fractions',
        subject: 'maths',
        subjectName: 'Mathématiques',
      },
      stars: 0,
      minutes: 25,
      program: ['Les priorités opératoires', 'Les nombres relatifs', 'Les fractions'],
      exercises: [
        { label: 'Exercice 1', title: 'Échauffement : les priorités' },
        { label: 'Exercice 2', title: 'Additionner et soustraire des relatifs' },
      ],
      score: null,
      passed: null,
      step: null,
    },
    {
      status: 'todo',
      kind: 'new',
      chapter: {
        code: 'M02',
        title: 'Puissances et notation scientifique',
        subject: 'maths',
        subjectName: 'Mathématiques',
      },
      stars: 0,
      minutes: 25,
      program: [],
      exercises: [],
      score: null,
      passed: null,
      step: null,
    },
  ],
  streak: {
    days: 0,
    missesLeft: 2,
    savedYesterday: false,
    week: ['23', '24', '25', '26', '27', '28', '29'].map((d, i) => ({
      date: `2026-11-${d}`,
      state: i === 0 ? 'rest' : i < 5 ? 'upcoming' : 'rest',
      today: d === '24',
    })),
  },
  reward: null,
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
  http.get('/api/today', () => HttpResponse.json(aToday())),
  http.post('/api/accounts/onboarding', () =>
    HttpResponse.json(aStudent({ avatar: 'fox', onboarded: true })),
  ),
  http.get('/api/accounts/settings', () => HttpResponse.json(someSettings())),
  http.put('/api/accounts/settings', async ({ request }) =>
    HttpResponse.json(await request.json()),
  ),
  http.post('/api/accounts/email', () => new HttpResponse(null, { status: 204 })),
  http.post('/api/accounts/email/confirm', () =>
    HttpResponse.json(aStudent({ email: 'leo.nouveau@example.com', onboarded: true })),
  ),
  http.post('/api/accounts/logout', () => new HttpResponse(null, { status: 204 })),
  http.delete('/api/accounts/me', () => new HttpResponse(null, { status: 204 })),
  http.get('/api/invitations/:token', () => HttpResponse.json(anInvitation())),
  http.post('/api/invitations/:token/accept', () => HttpResponse.json(aParent())),
  http.post('/api/invitations/:token/refuse', () => new HttpResponse(null, { status: 204 })),
];
