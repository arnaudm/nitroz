import { express } from '@igojs/server';

import * as controller from './accounts.controller';

const router = express.Router();

router.post('/signup', controller.signUp);

export default router;
