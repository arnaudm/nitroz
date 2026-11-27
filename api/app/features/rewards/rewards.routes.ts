import { express } from '@igojs/server';

import { requireAuth } from '../../shared/authentication';
import * as controller from './rewards.controller';

const router = express.Router();

router.get('/', requireAuth, controller.list);
router.post('/', requireAuth, controller.create);
router.delete('/:id', requireAuth, controller.remove);
router.post('/:id/given', requireAuth, controller.markGiven);

export default router;
