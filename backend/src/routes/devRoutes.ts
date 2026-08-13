import { Router } from 'express';
import { simulateMessage } from '../controllers/devController';

const router = Router();

router.post('/simulate-message', simulateMessage);

export default router;
