import { express } from '@igojs/server';

import { requireAuth } from '../../shared/authentication';
import * as controller from './followers.controller';

const router = express.Router();

router.get('/', requireAuth, controller.list);
router.post('/', requireAuth, controller.invite);
router.post('/:id/resend', requireAuth, controller.resend);
router.patch('/:id', requireAuth, controller.changeAccess);
router.delete('/:id', requireAuth, controller.remove);

export default router;
