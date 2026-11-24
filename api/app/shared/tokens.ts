import { createHash, randomBytes, randomInt, timingSafeEqual } from 'node:crypto';

// Jeton d'un lien envoyé par e-mail : 256 bits, lisible dans une URL
export const randomToken = () => randomBytes(32).toString('base64url');

// Code à 6 chiffres, zéros compris
export const randomCode = () => String(randomInt(0, 1_000_000)).padStart(6, '0');

// Seule l'empreinte est stockée : ni le jeton ni le code ne sont en base en clair
export const sha256 = (value: string) => createHash('sha256').update(value).digest('hex');

export const sameHash = (a: string, b: string) =>
  a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));
