import { Router } from 'express';
import { getAnalytics } from '../controllers/analyticsController';
import { authenticateJWT } from '../middleware/authMiddleware';

const router = Router();

router.use(authenticateJWT);

router.get('/', getAnalytics);

export default router;
