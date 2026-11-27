import type { Config } from '@igojs/server';

// Chargé par igo avant le mailer. Hetzner bloque le port 465 en sortie : hors
// 465 (587 en prod), le SMTP passe en STARTTLS au lieu du TLS direct.
export const init = (config: Config) => {
  const mailer = config.mailer as { transport: { port: number | string; secure: boolean } };
  mailer.transport.secure = Number(mailer.transport.port) === 465;
};
