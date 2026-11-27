import { express } from '@igojs/server';

import { requireAuth } from '../../shared/authentication';
import * as controller from './chapters.controller';

const router = express.Router();

router.get('/', requireAuth, controller.index);
router.get('/:code', requireAuth, controller.show);
router.get('/:code/lesson', requireAuth, controller.lesson);

export default router;
