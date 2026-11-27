import { dev } from '@igojs/server';
import assert from 'assert';

import Confusion from '../../../app/models/Confusion';
import User from '../../../app/models/User';

dev.test();

const agent = dev.agent;

const createStudent = () =>
  User.create({
    role: 'student',
    email: 'leo@example.com',
    first_name: 'Léo',
    track: '3eme-2026-2027',
    onboarded_at: new Date(),
  });

const report = (userId: number, body: Record<string, unknown>) =>
  agent.post('/api/confusions', { session: { userId }, body });

describe('api/confusions', function () {
  it('note l’encadré resté flou, avec son titre tiré de la fiche', async () => {
    const student = await createStudent();

    const res = await report(student.id, { chapter: 'M01', box: 1, level: 2 });

    assert.strictEqual(res.statusCode, 204);
    const confusion = await Confusion.first();
    assert.strictEqual(confusion?.box_ref, 'M01-c1');
    assert.strictEqual(confusion?.box_label, 'Dans quel ordre calculer ?');
    assert.strictEqual(confusion?.level, 2);
    assert.strictEqual(confusion?.seen_by_parent_at, null);
  });

  it('ne fait pas de doublon tant que le parent n’a pas vu le premier signalement', async () => {
    const student = await createStudent();
    await report(student.id, { chapter: 'M01', box: 2, level: 1 });

    await report(student.id, { chapter: 'M01', box: 2, level: 2 });

    assert.strictEqual(await Confusion.count(), 1);
    assert.strictEqual((await Confusion.first())?.level, 2);
  });

  it('crée un nouveau signalement une fois le premier vu par le parent', async () => {
    const student = await createStudent();
    await report(student.id, { chapter: 'M01', box: 2, level: 1 });
    await Confusion.update({ seen_by_parent_at: new Date() });

    await report(student.id, { chapter: 'M01', box: 2, level: 1 });

    assert.strictEqual(await Confusion.count(), 2);
  });

  it('ne connaît pas un encadré qui n’existe pas', async () => {
    const student = await createStudent();

    const res = await report(student.id, { chapter: 'M01', box: 99, level: 1 });

    assert.strictEqual(res.statusCode, 404);
  });

  it('refuse un niveau inconnu', async () => {
    const student = await createStudent();

    const res = await report(student.id, { chapter: 'M01', box: 1, level: 3 });

    assert.strictEqual(res.statusCode, 400);
  });

  it('répond 401 sans session et 403 à un parent', async () => {
    const parent = await User.create({ role: 'follower', email: 'parent@example.com' });

    assert.strictEqual((await agent.post('/api/confusions', { body: {} })).statusCode, 401);
    const res = await report(parent.id, { chapter: 'M01', box: 1, level: 1 });
    assert.strictEqual(res.statusCode, 403);
  });
});
