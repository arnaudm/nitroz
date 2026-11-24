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
export async function createStudent({ onboarded = false } = {}) {
  const id = `${Date.now()}-${randomBytes(4).toString('hex')}`;
  const email = `leo-${id}@nitroz.test`;
  const token = randomBytes(32).toString('base64url');
  const db = await connect();
  try {
    const [user] = await db.execute<mysql.ResultSetHeader>(
      `INSERT INTO users (role, email, first_name, track, avatar, sounds, reduced_motion, onboarded_at)
       VALUES ('student', ?, 'Léo', '3eme-2026-2027', ?, 1, 0, ?)`,
      [email, onboarded ? 'fox' : null, onboarded ? new Date() : null],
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
  } finally {
    await db.end();
  }
  return { email, token };
}
