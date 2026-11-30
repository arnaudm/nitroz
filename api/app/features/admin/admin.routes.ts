import { express } from '@igojs/server';

import { requireAdmin } from '../../shared/admin';
import * as controller from './admin.controller';

const router = express.Router();

router.get('/dashboard', requireAdmin, controller.dashboard);
router.get('/reports', requireAdmin, controller.listReports);
router.put('/reports/:id', requireAdmin, controller.markReport);
router.get('/accounts', requireAdmin, controller.search);
router.get('/accounts/:id', requireAdmin, controller.show);
router.post('/accounts/:id/email-change', requireAdmin, controller.changeEmail);
router.post('/accounts/:id/login-link', requireAdmin, controller.loginLink);
router.put('/accounts/:id/parent-email', requireAdmin, controller.parentEmail);
router.put('/accounts/:id/track', requireAdmin, controller.changeTrack);
router.delete('/accounts/:id', requireAdmin, controller.remove);

export default router;
