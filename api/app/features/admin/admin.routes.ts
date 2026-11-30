import { express } from '@igojs/server';

import { requireAdmin } from '../../shared/admin';
import * as controller from './admin.controller';

const router = express.Router();

router.get('/dashboard', requireAdmin, controller.dashboard);

export default router;
