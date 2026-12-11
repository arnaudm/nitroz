import { express } from '@igojs/server';

import { requireAuth } from '../../shared/authentication';
import * as controller from './study-sessions.controller';

const router = express.Router();

router.post('/', requireAuth, controller.start);
router.get('/current', requireAuth, controller.current);
router.get('/last-finished', requireAuth, controller.lastFinished);
router.post('/:id/lesson-read', requireAuth, controller.markLessonRead);
router.put('/:id/answers/:ref', requireAuth, controller.saveAnswer);
router.post('/:id/submit', requireAuth, controller.submit);
router.post('/:id/answer-key', requireAuth, controller.openAnswerKey);
router.get('/:id/answer-key', requireAuth, controller.answerKey);
router.post('/:id/finish', requireAuth, controller.finish);
router.post('/:id/set-aside', requireAuth, controller.setAside);
router.get('/:id', requireAuth, controller.show);

export default router;
