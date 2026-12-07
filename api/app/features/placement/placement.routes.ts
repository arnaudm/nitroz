import { express } from '@igojs/server';

import { requireAuth } from '../../shared/authentication';
import * as controller from './placement.controller';

const router = express.Router();

router.get('/current', requireAuth, controller.current);
router.put('/current/exercises/:number', requireAuth, controller.saveExercise);
router.post('/current/finish', requireAuth, controller.finish);

export default router;
