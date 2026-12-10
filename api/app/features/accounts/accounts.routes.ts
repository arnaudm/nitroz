import { express } from '@igojs/server';

import { requireAuth } from '../../shared/authentication';
import * as controller from './accounts.controller';

const router = express.Router();

router.post('/signup', controller.signUp);
router.post('/signup/adult', controller.signUpAdult);
router.post('/login-links', controller.sendLoginLink);
router.post('/login/token', controller.loginWithToken);
router.post('/login/code', controller.loginWithCode);
router.get('/me', requireAuth, controller.me);
router.post('/onboarding', requireAuth, controller.completeOnboarding);
router.get('/settings', requireAuth, controller.settings);
router.put('/settings', requireAuth, controller.saveSettings);
router.post('/email', requireAuth, controller.changeEmail);
router.post('/email/confirm', controller.confirmEmail);
router.post('/logout', controller.logout);
router.delete('/me', requireAuth, controller.deleteAccount);

export default router;
