import { express } from '@igojs/server';

import * as controller from './tracks.controller';

const router = express.Router();

router.get('/', controller.index);

export default router;
