import { Router } from 'express';
import { verifyWebhook, handleIncomingWebhook } from '../controllers/webhookController';

const router = Router();

router.get('/whatsapp', verifyWebhook);
router.post('/whatsapp', handleIncomingWebhook);

export default router;
