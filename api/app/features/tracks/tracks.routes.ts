import { express } from '@igojs/server';

import { requireAuth } from '../../shared/authentication';
import * as controller from './tracks.controller';

const router = express.Router();

router.get('/', controller.index);
router.get('/:track/chapters/:code/figures/:name', requireAuth, controller.figure);

export default router;
