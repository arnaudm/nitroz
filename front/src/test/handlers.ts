import { http, HttpResponse } from 'msw';

import type { Me, Settings } from '@/features/accounts/types';
import type { Family, FamilyStudent, FollowerList, RewardList } from '@/features/family/types';
import type { Invitation } from '@/features/invitations/types';
import type { Placement } from '@/features/placement/types';
import type { Today } from '@/features/today/types';
import type { Track } from '@/features/tracks/types';
import type { StudySession } from '@/features/study-sessions/types';

export const aTrack = (overrides: Partial<Track> = {}): Track => ({
  code: '3eme-2026-2027',
  name: '3ème, 2026-2027',
  programme: '3ème',
  cycle: 'college',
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

export const aFourth = (overrides: Partial<Track> = {}): Track =>
  aTrack({
    code: '4eme-2026-2027',
    name: '4ème, 2026-2027',
    programme: '4ème',
    exam: '',
    ...overrides,
  });

export const aPrimary = (overrides: Partial<Track> = {}): Track =>
  aTrack({
    code: 'cm1-2026-2027',
    name: 'CM1, 2026-2027',
    programme: 'CM1',
    cycle: 'primaire',
    exam: '',
    subjects: [
      {
        code: 'maths',
        name: 'Mathématiques',
        chapters: [{ code: 'M01', name: 'La valeur des chiffres' }],
      },
    ],
    ...overrides,
  });

export const aSecond = (overrides: Partial<Track> = {}): Track =>
  aTrack({
    code: '2nde-2026-2027',
    name: '2nde, 2026-2027',
    programme: '2nde',
    cycle: 'lycee',
    exam: '',
    subjects: [
      { code: 'maths', name: 'Mathématiques', chapters: [{ code: 'M01', name: 'Nombres réels' }] },
      { code: 'ses', name: 'SES', chapters: [{ code: 'C01', name: 'Les économistes' }] },
      { code: 'snt', name: 'SNT', chapters: [{ code: 'N01', name: 'Python' }] },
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
  admin: false,
  actingFor: null,
  ...overrides,
});

export const aToday = (overrides: Partial<Today> = {}): Today => ({
  firstName: 'Léo',
  date: '2026-11-24',
  placement: null,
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
        { label: 'Exercice 1', title: 'Échauffement : les priorités', done: false },
        { label: 'Exercice 2', title: 'Additionner et soustraire des relatifs', done: false },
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
  extra: null,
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

export const aParent = (overrides: Partial<Me> = {}): Me =>
  aStudent({ id: 2, role: 'follower', email: 'parent@example.com', firstName: null, ...overrides });

export const someSettings = (overrides: Partial<Settings> = {}): Settings => ({
  firstName: 'Léo',
  avatar: 'fox',
  days: ['mon', 'tue', 'wed', 'thu', 'fri'],
  programme: '3ème',
  ...overrides,
});

export const anInvitation = (overrides: Partial<Invitation> = {}): Invitation => ({
  student: { firstName: 'Léo', avatar: 'fox', programme: '3ème' },
  access: 'full',
  consent: true,
  byStudent: true,
  ...overrides,
});

const M01 = {
  code: 'M01',
  title: 'Calculs de base : priorités, relatifs, fractions',
  subject: 'maths',
  subjectName: 'Mathématiques',
};
const F01 = { code: 'F01', title: 'Classes de mots', subject: 'francais', subjectName: 'Français' };

export const aFamilyStudent = (overrides: Partial<FamilyStudent> = {}): FamilyStudent => ({
  id: 1,
  firstName: 'Léo',
  avatar: 'fox',
  access: 'full',
  linked: false,
  track: { name: '3ème, 2026-2027', exam: 'Brevet 2027' },
  week: { done: 6, planned: 10 },
  streak: {
    days: 4,
    missesLeft: 1,
    week: [
      '2026-11-23',
      '2026-11-24',
      '2026-11-25',
      '2026-11-26',
      '2026-11-27',
      '2026-11-28',
      '2026-11-29',
    ].map((date, i) => ({ date, state: i < 4 ? 'done' : 'upcoming', today: i === 4 })),
  },
  chaptersStarted: 3,
  stars: 5,
  chapters: [
    { chapter: M01, stars: 2 },
    { chapter: F01, stars: 0 },
  ],
  weekSessions: [{ id: 3, chapter: M01, date: '2026-11-27' }],
  full: {
    trajectory: {
      start: '2026-11-02',
      exam: '2027-06-24',
      today: '2026-11-27',
      total: 136,
      started: 3,
      target: 15,
      projection: 30,
      gap: -12,
      firstStarts: ['2026-11-05', '2026-11-12', '2026-11-20'],
      until: 'exam',
    },
    sessionsTotal: 12,
    reward: { label: 'Choisir le film du soir', sessionsLeft: 3 },
    rewardsToGive: [],
    blocked: [{ chapter: F01, kind: 'new', score: 60 }],
    setAside: [],
    friends: ['Malik', 'Zoé'],
    confusions: [
      {
        id: 7,
        chapter: M01,
        label: 'Dans quel ordre calculer ?',
        level: 2,
        date: '2026-11-26T17:30:00.000Z',
        seen: false,
      },
    ],
    recent: [{ id: 3, chapter: M01, kind: 'new', date: '2026-11-27', score: 90, passed: true }],
    placements: [],
  },
  ...overrides,
});

export const aFamily = (overrides: Partial<Family> = {}): Family => ({
  date: '2026-11-27',
  students: [aFamilyStudent()],
  ...overrides,
});

export const someRewards = (overrides: Partial<RewardList> = {}): RewardList => ({
  students: [
    {
      student: { id: 1, firstName: 'Léo' },
      sessionsDone: 12,
      upcoming: [
        {
          id: 4,
          label: 'Choisir le film du soir',
          atSession: 15,
          sessionsLeft: 3,
          reachedAt: null,
          given: false,
        },
      ],
      reached: [
        {
          id: 3,
          label: 'Une sortie au choix',
          atSession: 10,
          sessionsLeft: 0,
          reachedAt: '2026-11-25T18:00:00.000Z',
          given: false,
        },
      ],
    },
  ],
  ...overrides,
});

export const someFollowers = (overrides: Partial<FollowerList> = {}): FollowerList => ({
  students: [
    {
      student: { id: 1, firstName: 'Léo' },
      followers: [
        {
          id: 1,
          email: 'parent@example.com',
          access: 'full',
          status: 'accepted',
          consent: true,
          expired: false,
        },
        {
          id: 2,
          email: 'mamie@example.com',
          access: 'encouragement',
          status: 'invited',
          consent: false,
          expired: false,
        },
      ],
    },
  ],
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
export const aPlacement = (overrides: Partial<Placement> = {}): Placement => ({
  subject: 'maths',
  title: 'Faisons le point',
  introHtml: '<p>Quelques questions pour savoir par où commencer.</p>',
  exercises: [
    {
      number: 1,
      title: 'Exercice 1 : Des calculs tout simples',
      html: '<p>8 + 6 = <span data-q="BILAN-f1-ex1-a"></span></p>',
      questions: [
        {
          ref: 'BILAN-f1-ex1-a',
          kind: 'text',
          required: true,
          label: 'a)',
          math: false,
        },
      ],
    },
    {
      number: 2,
      title: 'Exercice 2 : Les doubles',
      html: '<p>7 + 7 = <span data-q="BILAN-f1-ex2-a"></span></p>',
      questions: [
        {
          ref: 'BILAN-f1-ex2-a',
          kind: 'text',
          required: true,
          label: 'a)',
          math: false,
        },
      ],
    },
  ],
  done: [],
  ...overrides,
});

export const handlers = [
  http.get('/api/placement/current', () => HttpResponse.json(aPlacement())),
  http.get('/api/tracks', () => HttpResponse.json({ tracks: [aTrack()] })),
  http.post('/api/accounts/signup', () => new HttpResponse(null, { status: 204 })),
  http.post('/api/accounts/signup/adult', () => new HttpResponse(null, { status: 204 })),
  http.post('/api/accounts/login-links', () => new HttpResponse(null, { status: 204 })),
  http.post('/api/accounts/login/token', () => HttpResponse.json(aStudent())),
  http.post('/api/accounts/login/code', () => HttpResponse.json(aStudent())),
  http.get('/api/accounts/me', () => HttpResponse.json(aStudent())),
  http.get('/api/today', () => HttpResponse.json(aToday())),
  http.get('/api/study-sessions/current', () => problem(404, '/problems/no-ongoing-session')),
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
  http.get('/api/family', () => HttpResponse.json(aFamily())),
  http.post('/api/family/confusions/:id/seen', () => new HttpResponse(null, { status: 204 })),
  http.get('/api/rewards', () => HttpResponse.json(someRewards())),
  http.get('/api/followers', () => HttpResponse.json(someFollowers())),
  http.get('/api/family/students/:id', () =>
    HttpResponse.json({
      student: { id: 1, firstName: 'Léo' },
      subjects: [
        {
          code: 'maths',
          name: 'Mathématiques',
          stars: 1,
          chapters: [
            {
              chapter: M01,
              available: true,
              started: true,
              stars: 1,
              sessions: [
                {
                  id: 3,
                  kind: 'new',
                  worksheet: 1,
                  date: '2026-11-27',
                  finished: true,
                  attempts: [
                    {
                      number: 1,
                      score: 50,
                      passed: false,
                      answers: [
                        {
                          ref: 'M01-f1-ex4-e',
                          label: 'Pourquoi A et B ne sont-ils pas égaux ?',
                          value: 'parce que',
                          correct: false,
                          gradedBy: 'ai',
                          feedback: 'Il faut dire que la multiplication passe avant.',
                        },
                      ],
                    },
                  ],
                },
              ],
            },
            {
              chapter: {
                code: 'M02',
                title: 'Puissances',
                subject: 'maths',
                subjectName: 'Mathématiques',
              },
              available: true,
              started: false,
              stars: 0,
              sessions: [],
            },
          ],
        },
        { code: 'francais', name: 'Français', stars: 0, chapters: [] },
      ],
    }),
  ),
  http.get('/api/family/students/:id/chapters/:code', () =>
    HttpResponse.json({
      student: { id: 1, firstName: 'Léo' },
      chapter: M01,
      stars: 1,
      lessonHtml: '<h2>Les priorités</h2><p>D’abord les parenthèses.</p>',
      pdfs: [
        { label: 'Fiche de cours', url: '/api/tracks/3eme-2026-2027/chapters/M01/pdf/1-cours.pdf' },
      ],
      worksheets: [
        {
          number: 1,
          done: true,
          answerKey: {
            html: [
              '<h2>Exercice 1</h2>',
              '<p>a) 5 + 3 × 4 = <span data-q="M01-f1-ex1-a"></span></p>',
              '<p>b) Le résultat est-il pair ? <span data-q="M01-f1-ex1-b" data-option="0"></span> oui <span data-q="M01-f1-ex1-b" data-option="1"></span> non</p>',
              '<div data-q="M01-f1-ex1-c"></div>',
              '<div class="box methode corrige-exercice"><h3 class="box-title">Corrigé de l’exercice 1</h3><p>a) 5 + 12 = 17</p></div>',
              '<div class="box astuce pour-le-parent"><div class="box-title">Pour le parent</div><p>Demandez-lui de recommencer.</p></div>',
            ].join(''),
            questions: [
              {
                ref: 'M01-f1-ex1-a',
                kind: 'text',
                required: true,
                math: false,
                label: 'a) 5 + 3 × 4 =',
              },
              {
                ref: 'M01-f1-ex1-b',
                kind: 'check',
                required: true,
                math: false,
                options: 2,
                single: true,
                label: 'b) Le résultat est-il pair ?',
              },
              {
                ref: 'M01-f1-ex1-c',
                kind: 'writing',
                required: true,
                math: false,
                lines: 2,
                label: 'Explique.',
              },
            ],
            calculator: false,
            expected: {
              'M01-f1-ex1-a': { html: '17' },
              'M01-f1-ex1-b': { options: [1] },
              'M01-f1-ex1-c': { attendu: 'la <strong>multiplication</strong> d’abord.' },
            },
          },
          answerKeyPdf: '/api/family/students/1/chapters/M01/answer-keys/1',
        },
        { number: 2, done: false, answerKey: null, answerKeyPdf: null },
      ],
    }),
  ),
  http.post('/api/followers', async ({ request }) => {
    const body = (await request.json()) as { email: string; access: 'full' | 'encouragement' };
    return HttpResponse.json(
      { id: 9, ...body, status: 'invited', consent: false, expired: false },
      { status: 201 },
    );
  }),
  http.post('/api/followers/:id/resend', () => new HttpResponse(null, { status: 204 })),
  http.patch('/api/followers/:id', () => HttpResponse.json({})),
  http.delete('/api/followers/:id', () => new HttpResponse(null, { status: 204 })),
  http.post('/api/rewards', () => new HttpResponse(null, { status: 204 })),
  http.delete('/api/rewards/:id', () => new HttpResponse(null, { status: 204 })),
  http.post('/api/rewards/:id/given', () => new HttpResponse(null, { status: 204 })),
];

// Une séance qui s'ouvre sur la fiche de M01
export const aStudySession = (overrides: Partial<StudySession> = {}): StudySession => ({
  id: 7,
  kind: 'new',
  step: 'lesson',
  chapter: {
    code: 'M01',
    title: 'Calculs de base : priorités, relatifs, fractions',
    subject: 'maths',
    subjectName: 'Mathématiques',
  },
  stars: 0,
  lessonHtml: '<h2>1. Les priorités opératoires</h2>',
  reminderHtml: null,
  worksheet: null,
  result: null,
  summary: null,
  ...overrides,
});
