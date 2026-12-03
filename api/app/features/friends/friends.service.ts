import type { Instance } from '@igojs/db';
import { cache } from '@igojs/server';
import { randomInt } from 'node:crypto';

import Friendship from '../../models/Friendship';
import User from '../../models/User';
import type { UserRow } from '../../models/User';

export const MAX_FRIENDS = 30;
export const MAX_WRONG_CODES = 10;
const WRONG_CODES_WINDOW = 60 * 60 * 1000;

// 32 signes, sans ceux qu'on confond : 0 et O, 1 et I
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export const normalizeCode = (code: string) => code.trim().toUpperCase();

const newCode = () =>
  Array.from({ length: 6 }, () => ALPHABET[randomInt(ALPHABET.length)]).join('');

// Un nouveau code, unique : on recommence sur un doublon
export const renewCode = async (student: Instance<UserRow>) => {
  for (let i = 0; i < 5; i++) {
    try {
      return (await student.update({ friend_code: newCode() })).friend_code!;
    } catch (error) {
      if ((error as { code?: string } | null)?.code !== 'ER_DUP_ENTRY') {
        throw error;
      }
    }
  }
  throw new Error('Code d’ami impossible à créer');
};

// Les élèves inscrits avant US-53 reçoivent leur code à la première demande
export const codeOf = async (student: Instance<UserRow>) =>
  student.friend_code ?? (await renewCode(student));

export const findByCode = async (code: string) => {
  const normalized = normalizeCode(code);
  if (!/^[A-Z0-9]{6}$/.test(normalized)) {
    return null;
  }
  const user = await User.where({ friend_code: normalized, role: 'student' }).first();
  return user ?? null;
};

const mine = (studentId: number) =>
  Friendship.where('student_id = ? OR friend_id = ?', [studentId, studentId]);

export const countFriends = (studentId: number) => mine(studentId).count();

export interface FriendView {
  id: number;
  firstName: string;
  avatar: string | null;
}

// Les amis d'un élève, par ordre alphabétique du prénom, puis de la plus ancienne amitié.
// `userId` reste côté serveur : il ne part jamais vers le navigateur
export const friendsOf = async (
  studentId: number,
): Promise<(FriendView & { userId: number })[]> => {
  const rows = await mine(studentId).order('id').list();
  if (rows.length === 0) {
    return [];
  }
  const otherOf = (row: { student_id: number; friend_id: number }) =>
    row.student_id === studentId ? row.friend_id : row.student_id;
  const others = await User.where({ id: rows.map(otherOf) }).list();
  return rows
    .map((row) => {
      const other = others.find((u) => u.id === otherOf(row));
      return {
        id: row.id,
        userId: otherOf(row),
        firstName: other?.first_name ?? '',
        avatar: other?.avatar ?? null,
      };
    })
    .toSorted((a, b) => a.firstName.localeCompare(b.firstName, 'fr'));
};

const pairOf = (a: number, b: number) =>
  a < b ? { student_id: a, friend_id: b } : { student_id: b, friend_id: a };

export const areFriends = async (a: number, b: number) =>
  !!(await Friendship.where(pairOf(a, b)).first());

export type AddResult =
  | { ok: true; friend: UserRow; created: boolean }
  | { error: 'unknown' | 'self' | 'full' | 'friend_full'; friend?: UserRow };

// Une amitié par paire : ajouter un ami déjà ami ne crée rien de plus
export const addFriend = async (student: UserRow, friend: UserRow | null): Promise<AddResult> => {
  if (!friend) {
    return { error: 'unknown' };
  }
  if (friend.id === student.id) {
    return { error: 'self' };
  }
  if (await areFriends(student.id, friend.id)) {
    return { ok: true, friend, created: false };
  }
  if ((await countFriends(student.id)) >= MAX_FRIENDS) {
    return { error: 'full' };
  }
  if ((await countFriends(friend.id)) >= MAX_FRIENDS) {
    return { error: 'friend_full', friend };
  }
  try {
    await Friendship.create(pairOf(student.id, friend.id));
  } catch (error) {
    // deux ajouts croisés au même instant : la paire existe déjà
    if ((error as { code?: string } | null)?.code !== 'ER_DUP_ENTRY') {
      throw error;
    }
  }
  return { ok: true, friend, created: true };
};

export const removeFriend = async (studentId: number, friendshipId: number) => {
  const row = await Friendship.find(friendshipId);
  if (!row || (row.student_id !== studentId && row.friend_id !== studentId)) {
    return false;
  }
  await Friendship.delete(row.id);
  return true;
};

// Les codes faux, comptés par compte ou par adresse IP, sur une heure à partir du premier
type Misses = { n: number; until: number };
const MISSES = 'friend-code-misses';

const currentMisses = async (key: string) => {
  const misses = (await cache.get(MISSES, key)) as Misses | null;
  return misses && misses.until > Date.now() ? misses : null;
};

export const tooManyMisses = async (key: string) =>
  ((await currentMisses(key))?.n ?? 0) >= MAX_WRONG_CODES;

export const countMiss = async (key: string) => {
  const now = Date.now();
  const misses = (await currentMisses(key)) ?? { n: 0, until: now + WRONG_CODES_WINDOW };
  await cache.put(
    MISSES,
    key,
    { n: misses.n + 1, until: misses.until },
    Math.ceil((misses.until - now) / 1000),
  );
};
