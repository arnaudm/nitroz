import { logger } from '@igojs/server';

import { sendConsentReminders } from './features/invitations/invitations.service';

const HOUR = 60 * 60 * 1000;

// Les tâches planifiées tournent dans le processus de l'API, toutes les heures :
// chacune note en base ce qu'elle a fait, une heure manquée se rattrape à la suivante
const run = async () => {
  try {
    await sendConsentReminders();
  } catch (err) {
    logger.error('job failed', { job: 'consent-reminders', error: String(err) });
  }
};

export const startJobs = () => {
  setTimeout(run, 60_000).unref();
  setInterval(run, HOUR).unref();
};
