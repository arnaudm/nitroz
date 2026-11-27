import { express } from '@igojs/server';

import { requireAuth } from '../../shared/authentication';
import * as controller from './chapters.controller';

const router = express.Router();

router.get('/', requireAuth, controller.index);

export default router;
