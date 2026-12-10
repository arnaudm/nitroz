import { config } from '@igojs/server';
import type { Express } from 'express';

import accounts from './features/accounts/accounts.routes';
import admin from './features/admin/admin.routes';
import chapters from './features/chapters/chapters.routes';
import confusions from './features/confusions/confusions.routes';
import errorReports from './features/error-reports/error-reports.routes';
import followers from './features/followers/followers.routes';
import family from './features/family/family.routes';
import friends, { links as friendLinks } from './features/friends/friends.routes';
import invitations from './features/invitations/invitations.routes';
import placement from './features/placement/placement.routes';
import rewards from './features/rewards/rewards.routes';
import team from './features/team/team.routes';
import studySessions from './features/study-sessions/study-sessions.routes';
import today from './features/today/today.routes';
import tracks from './features/tracks/tracks.routes';
import { trackVisit } from './shared/last-seen';

export const init = (app: Express) => {
  app.use(config.api.prefix, trackVisit);
  app.api('/accounts', accounts);
  app.api('/admin', admin);
  app.api('/chapters', chapters);
  app.api('/confusions', confusions);
  app.api('/error-reports', errorReports);
  app.api('/family', family);
  app.api('/followers', followers);
  app.api('/friends', friends);
  app.api('/friend-links', friendLinks);
  app.api('/invitations', invitations);
  app.api('/placement', placement);
  app.api('/rewards', rewards);
  app.api('/study-sessions', studySessions);
  app.api('/team', team);
  app.api('/today', today);
  app.api('/tracks', tracks);
};
