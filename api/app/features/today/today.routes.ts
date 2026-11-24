import { express } from '@igojs/server';

import { requireAuth } from '../../shared/authentication';
import * as controller from './today.controller';

const router = express.Router();

router.get('/', requireAuth, controller.show);

export default router;
