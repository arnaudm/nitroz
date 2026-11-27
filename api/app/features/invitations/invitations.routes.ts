import { express } from '@igojs/server';

import * as controller from './invitations.controller';

const router = express.Router();

// Publiques : le jeton du lien reçu par e-mail tient lieu de connexion
router.get('/:token', controller.show);
router.post('/:token/accept', controller.accept);
router.post('/:token/refuse', controller.refuse);

export default router;
