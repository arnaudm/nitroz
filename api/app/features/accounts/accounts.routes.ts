import { express } from '@igojs/server';

import { requireAuth } from '../../shared/authentication';
import * as controller from './accounts.controller';

const router = express.Router();

router.post('/signup', controller.signUp);
router.post('/login-links', controller.sendLoginLink);
router.post('/login/token', controller.loginWithToken);
router.post('/login/code', controller.loginWithCode);
router.get('/me', requireAuth, controller.me);
router.post('/onboarding', requireAuth, controller.completeOnboarding);

export default router;
