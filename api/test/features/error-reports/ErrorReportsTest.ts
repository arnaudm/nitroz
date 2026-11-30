import { dev } from '@igojs/server';
import assert from 'assert';

import ErrorReport from '../../../app/models/ErrorReport';
import Follower from '../../../app/models/Follower';
import User from '../../../app/models/User';
import { outbox } from '../../../app/shared/mail';

dev.test();

const agent = dev.agent;

const createStudent = async () => {
  const student = await User.create({
    role: 'student',
    email: 'leo@example.com',
    first_name: 'Léo',
    track: '3eme-2026-2027',
    onboarded_at: new Date(),
  });
  return student;
};

const report = (userId: number | null, body: Record<string, unknown>) =>
  agent.post('/api/error-reports', { ...(userId ? { session: { userId } } : {}), body });

describe('POST /api/error-reports', function () {
  beforeEach(() => {
    outbox.length = 0;
  });

  it('envoie le signalement d’une fiche à l’équipe, sans rien garder', async () => {
    const student = await createStudent();

    const res = await report(student.id, {
      chapter: 'M01',
      sheet: 'cours',
      message: 'Une coquille dans le 2e encadré',
    });

    assert.strictEqual(res.statusCode, 204);
    assert.strictEqual(outbox.length, 1);
    assert.strictEqual(outbox[0].to, 'contact@nitroz.fr');
    assert.strictEqual(outbox[0].subject, 'Signalement · M01 · Fiche de cours');
    assert.strictEqual(outbox[0].data.from, 'leo@example.com');
    assert.strictEqual(outbox[0].data.message, 'Une coquille dans le 2e encadré');
    assert.match(String(outbox[0].data.chapter), /^M01 · /);
  });

  it('joint à une question la réponse donnée et la réponse attendue, dans l’e-mail seulement', async () => {
    const student = await createStudent();
    const started = await agent.post('/api/study-sessions', {
      session: { userId: student.id },
      body: { chapter: 'M01', origin: 'chosen' },
    });
    await agent.post(`/api/study-sessions/${started.data.id}/lesson-read`, {
      session: { userId: student.id },
    });
    await agent.put(`/api/study-sessions/${started.data.id}/answers/M01-f1-ex1-a`, {
      session: { userId: student.id },
      body: { value: '12' },
    });

    const res = await report(student.id, {
      chapter: 'M01',
      sheet: 'feuille-1',
      question: 'M01-f1-ex1-a',
    });

    // 204 : rien ne revient au navigateur
    assert.strictEqual(res.statusCode, 204);
    // gardé pour l'administration, avec la réponse donnée et l'attendue du moment
    const stored = (await ErrorReport.where({ user_id: student.id }).first())!;
    assert.strictEqual(stored.question_ref, 'M01-f1-ex1-a');
    assert.strictEqual(stored.given_answer, '12');
    assert.strictEqual(stored.expected_answer, '17');
    assert.strictEqual(stored.handled_at, null);
    const question = outbox[0].data.question as Record<string, string>;
    assert.strictEqual(question.given, '12');
    assert.strictEqual(question.expected, '17');
    assert.match(question.label, /^M01-f1-ex1-a · a\) 5\+3×4=/);
  });

  it('accepte le signalement d’un adulte qui suit l’élève', async () => {
    const student = await createStudent();
    const parent = await User.create({ role: 'follower', email: 'parent@example.com' });
    await Follower.create({
      student_id: student.id,
      user_id: parent.id,
      email: 'parent@example.com',
      status: 'accepted',
    });

    const res = await report(parent.id, { chapter: 'M01', sheet: 'corrige-1' });

    assert.strictEqual(res.statusCode, 204);
    assert.strictEqual(outbox[0].data.role, 'adulte qui suit un élève');
  });

  it('refuse une fiche mal décrite (400)', async () => {
    const student = await createStudent();

    const res = await report(student.id, { chapter: 'M01', sheet: 'brouillon' });

    assert.strictEqual(res.statusCode, 400);
    assert.strictEqual(outbox.length, 0);
  });

  it('répond 404 pour un chapitre ou une question qui n’existe pas', async () => {
    const student = await createStudent();

    const chapter = await report(student.id, { chapter: 'Z99', sheet: 'cours' });
    const question = await report(student.id, {
      chapter: 'M01',
      sheet: 'feuille-1',
      question: 'M01-f2-ex1-a',
    });

    assert.strictEqual(chapter.statusCode, 404);
    assert.strictEqual(question.statusCode, 404);
  });

  it('répond 401 sans session', async () => {
    const res = await report(null, { chapter: 'M01', sheet: 'cours' });

    assert.strictEqual(res.statusCode, 401);
  });

  it('s’arrête à 10 signalements par jour, avec un message calme (429)', async () => {
    const student = await createStudent();
    for (let i = 0; i < 10; i++) {
      await report(student.id, { chapter: 'M01', sheet: 'cours' });
    }

    const res = await report(student.id, { chapter: 'M01', sheet: 'cours' });

    assert.strictEqual(res.statusCode, 429);
    assert.match(res.data.detail, /^Tu as déjà envoyé beaucoup de signalements/);
    assert.strictEqual(outbox.length, 10);
  });
});
