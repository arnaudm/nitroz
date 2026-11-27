import { express } from '@igojs/server';

import { requireAuth } from '../../shared/authentication';
import * as controller from './family.controller';

const router = express.Router();

router.get('/', requireAuth, controller.show);
router.post('/confusions/:id/seen', requireAuth, controller.markConfusionSeen);
router.get('/students/:id', requireAuth, controller.detail);
router.get('/students/:id/chapters/:code', requireAuth, controller.chapter);
router.get(
  '/students/:id/chapters/:code/answer-keys/:worksheet',
  requireAuth,
  controller.answerKeyPdf,
);

export default router;
