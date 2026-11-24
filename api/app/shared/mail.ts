import { config, logger, mailer } from '@igojs/server';

// Un mail part par le mailer d’igo : gabarit HTML views/emails/<template>.dust,
// rendu avec `data`. Le SMTP se règle par SMTP_HOST, SMTP_USER, SMTP_PASSWORD
// et SMTP_FROM.
export interface Mail {
  template: string;
  to: string;
  subject: string;
  data: Record<string, unknown>;
}

// En test, igo n'envoie rien : les mails restent ici, c'est la boîte que lisent les tests
export const outbox: Mail[] = [];

// Adresse publique du site, pour les liens des mails
export const appUrl = (path: string) =>
  `${(process.env.APP_URL || 'http://localhost:5173').replace(/\/$/, '')}${path}`;

// Domaines réservés aux exemples et aux tests (RFC 2606) : rien n'y part, même avec un SMTP
const RESERVED = /@(.+\.)?(example\.(com|net|org)|[^@]+\.(test|example|invalid|localhost))$/i;

export const sendMail = async (mail: Mail) => {
  if (config.env === 'test') {
    outbox.push(mail);
    return;
  }
  if (config.env === 'production' && !process.env.SMTP_HOST) {
    logger.error('mail not sent: SMTP not configured', { template: mail.template });
    return;
  }
  if (!process.env.SMTP_HOST || RESERVED.test(mail.to)) {
    // Hors production, le contenu s'affiche dans le terminal : son lien et son code servent
    if (config.env !== 'production') {
      logger.info('mail not sent', { ...mail });
    }
    return;
  }
  await mailer.send(mail.template, {
    ...mail.data,
    to: mail.to,
    subject: mail.subject,
    lang: 'fr',
  });
};
