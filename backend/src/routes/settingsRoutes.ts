import { Router } from 'express';
import { getIntegrationStatus } from '../controllers/settingsController';
import { authenticateJWT } from '../middleware/authMiddleware';

const router = Router();

router.get('/integration-status', authenticateJWT, getIntegrationStatus);

export default router;
