import { createHash, randomBytes } from 'node:crypto';
import path from 'node:path';

import mysql from 'mysql2/promise';

// Les tests posent eux-mêmes leurs comptes, directement en base : le jeton d'un
// lien de connexion n'existe sinon que dans le mail. La config MySQL est celle
// de l'API — son .env en local, l'environnement en CI.
try {
  process.loadEnvFile(path.resolve(import.meta.dirname, '../../api/.env'));
} catch {
  // pas de .env : l'environnement suffit
}

const connect = () =>
  mysql.createConnection({
    host: process.env.MYSQL_HOST ?? '127.0.0.1',
    port: Number(process.env.MYSQL_PORT ?? 3306),
    user: process.env.MYSQL_USERNAME ?? 'root',
    password: process.env.MYSQL_PASSWORD ?? '',
    database: process.env.MYSQL_DATABASE ?? 'nitroz',
  });

const sha256 = (value: string) => createHash('sha256').update(value).digest('hex');

// Un élève qui n'appartient qu'au test, et le jeton d'un lien pour s'y connecter
// Un chapitre déjà travaillé : ses étoiles et sa prochaine étape
interface Progress {
  chapter: string;
  stars: number;
  nextKind: 'new' | 'retry' | 'worksheet2' | 'review' | null;
  dueInDays?: number;
  // les feuilles faites : une séance terminée par feuille, son corrigé s'ouvre à l'adulte
  done?: (1 | 2)[];
}

export async function createStudent({
  onboarded = false,
  progress = [] as Progress[],
  track = '3eme-2026-2027',
} = {}) {
  const id = `${Date.now()}-${randomBytes(4).toString('hex')}`;
  const email = `leo-${id}@nitroz.test`;
  const token = randomBytes(32).toString('base64url');
  const db = await connect();
  let studentId = 0;
  try {
    const [user] = await db.execute<mysql.ResultSetHeader>(
      `INSERT INTO users (role, email, first_name, track, avatar, onboarded_at)
       VALUES ('student', ?, 'Léo', ?, ?, ?)`,
      [email, track, onboarded ? 'fox' : null, onboarded ? new Date() : null],
    );
    if (onboarded) {
      // tous les jours : aujourd'hui est un jour de révision, quel que soit le jour du test
      await db.execute(
        `INSERT INTO study_schedules (student_id, days, since)
         VALUES (?, 'mon,tue,wed,thu,fri,sat,sun', CURDATE())`,
        [user.insertId],
      );
    }
    await db.execute(
      `INSERT INTO login_links (user_id, token_hash, code_hash, expires_at)
       VALUES (?, ?, ?, ?)`,
      [user.insertId, sha256(token), sha256('000000'), new Date(Date.now() + 15 * 60 * 1000)],
    );
    for (const p of progress) {
      await db.execute(
        `INSERT INTO chapter_progress (student_id, track, chapter, stars, next_kind, due_on)
         VALUES (?, ?, ?, ?, ?, DATE_ADD(CURDATE(), INTERVAL ? DAY))`,
        [user.insertId, track, p.chapter, p.stars, p.nextKind, p.dueInDays ?? 0],
      );
      for (const worksheet of p.done ?? []) {
        await db.execute(
          `INSERT INTO study_sessions
             (student_id, track, chapter, worksheet, kind, origin, step, finished_at, day)
           VALUES (?, ?, ?, ?, ?, 'suggested', 'summary', NOW(), CURDATE())`,
          [user.insertId, track, p.chapter, worksheet, worksheet === 2 ? 'worksheet2' : 'new'],
        );
      }
    }
    studentId = user.insertId;
  } finally {
    await db.end();
  }
  return { id: studentId, email, token };
}

// Le parent prévenu à l'inscription d'un élève, et le jeton du lien de son e-mail
export async function createParentNotice() {
  const student = await createStudent({ onboarded: true });
  const invitation = randomBytes(32).toString('base64url');
  const db = await connect();
  try {
    await db.execute(
      `INSERT INTO followers (student_id, email, access, consent, status, invited_by, token_hash, expires_at)
       VALUES (?, ?, 'full', 1, 'invited', ?, ?, ?)`,
      [
        student.id,
        `parent-${student.id}-${randomBytes(4).toString('hex')}@nitroz.test`,
        student.id,
        sha256(invitation),
        new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      ],
    );
  } finally {
    await db.end();
  }
  return { student, invitation };
}

// Un adulte qui suit déjà l'élève, au niveau donné, et le jeton d'un lien pour s'y connecter
export async function createFollower(studentId: number, access: 'full' | 'encouragement') {
  const email = `adulte-${studentId}-${randomBytes(4).toString('hex')}@nitroz.test`;
  const token = randomBytes(32).toString('base64url');
  const db = await connect();
  try {
    const [user] = await db.execute<mysql.ResultSetHeader>(
      `INSERT INTO users (role, email, first_name) VALUES ('follower', ?, ?)`,
      [email, 'Claire'],
    );
    await db.execute(
      `INSERT INTO followers (student_id, user_id, email, access, status, accepted_at)
       VALUES (?, ?, ?, ?, 'accepted', NOW())`,
      [studentId, user.insertId, email, access],
    );
    await db.execute(
      `INSERT INTO login_links (user_id, token_hash, code_hash, expires_at)
       VALUES (?, ?, ?, ?)`,
      [user.insertId, sha256(token), sha256('000000'), new Date(Date.now() + 15 * 60 * 1000)],
    );
  } finally {
    await db.end();
  }
  return { email, token };
}

// L'éditeur du site : l'adresse que playwright.config.ts donne à ADMIN_EMAILS. Il suit
// un élève, sans quoi la purge des comptes (US-37) le supprimerait.
export const ADMIN_EMAIL = 'editeur@nitroz.test';

export async function createAdmin() {
  const { id: studentId } = await createStudent({ onboarded: true });
  const token = randomBytes(32).toString('base64url');
  const db = await connect();
  try {
    const [user] = await db.execute<mysql.ResultSetHeader>(
      `INSERT INTO users (role, email) VALUES ('follower', ?)
       ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id)`,
      [ADMIN_EMAIL],
    );
    await db.execute(
      `INSERT INTO followers (student_id, user_id, email, access, status, accepted_at)
       VALUES (?, ?, ?, 'full', 'accepted', NOW())`,
      [studentId, user.insertId, ADMIN_EMAIL],
    );
    await db.execute(
      `INSERT INTO login_links (user_id, token_hash, code_hash, expires_at)
       VALUES (?, ?, ?, ?)`,
      [user.insertId, sha256(token), sha256('000000'), new Date(Date.now() + 15 * 60 * 1000)],
    );
  } finally {
    await db.end();
  }
  return { token };
}

// Un adulte qui ne suit encore personne, pour créer son premier enfant (US-58).
// Il n'a pas de ligne `followers` : la purge des comptes ne tourne pas pendant un test.
export async function createAdultWithoutStudent() {
  const email = `parent-seul-${Date.now()}-${randomBytes(4).toString('hex')}@nitroz.test`;
  const token = randomBytes(32).toString('base64url');
  const db = await connect();
  let adultId = 0;
  try {
    const [user] = await db.execute<mysql.ResultSetHeader>(
      `INSERT INTO users (role, email) VALUES ('follower', ?)`,
      [email],
    );
    await db.execute(
      `INSERT INTO login_links (user_id, token_hash, code_hash, expires_at)
       VALUES (?, ?, ?, ?)`,
      [user.insertId, sha256(token), sha256('000000'), new Date(Date.now() + 15 * 60 * 1000)],
    );
    adultId = user.insertId;
  } finally {
    await db.end();
  }
  return { id: adultId, email, token };
}
