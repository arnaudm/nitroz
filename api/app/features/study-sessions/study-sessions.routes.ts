import { express } from '@igojs/server';

import { requireAuth } from '../../shared/authentication';
import * as controller from './study-sessions.controller';

const router = express.Router();

router.post('/', requireAuth, controller.start);
router.get('/current', requireAuth, controller.current);
router.post('/:id/lesson-read', requireAuth, controller.markLessonRead);

export default router;
