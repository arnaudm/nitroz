import { express } from '@igojs/server';

import { requireAuth } from '../../shared/authentication';
import * as controller from './error-reports.controller';

const router = express.Router();

router.post('/', requireAuth, controller.report);

export default router;
