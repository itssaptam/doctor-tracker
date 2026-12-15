import { Router } from 'express';
import { getOverview } from '../controllers/stats.controller.js';
import { validate } from '../middleware/validate.js';
import { overviewSchema } from '../validators/stats.js';

const router = Router();

router.get('/overview', validate(overviewSchema), getOverview);

export default router;
