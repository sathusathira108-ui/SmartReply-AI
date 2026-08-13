import { Router } from 'express';
import { getEscalations, updateEscalationStatus } from '../controllers/escalationController';
import { authenticateJWT } from '../middleware/authMiddleware';

const router = Router();

router.use(authenticateJWT);

router.get('/', getEscalations);
router.put('/:id', updateEscalationStatus);

export default router;
