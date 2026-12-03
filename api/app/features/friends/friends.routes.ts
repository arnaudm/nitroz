import { express } from '@igojs/server';

import { requireAuth } from '../../shared/authentication';
import * as controller from './friends.controller';

const router = express.Router();

router.get('/', requireAuth, controller.list);
router.post('/', requireAuth, controller.add);
router.post('/code', requireAuth, controller.renewCode);
router.delete('/:id', requireAuth, controller.remove);

// la page publique d'un lien d'ami
export const links = express.Router();

links.get('/:code', controller.showLink);

export default router;
