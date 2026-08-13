import { Router } from 'express';
import {
  getConversations,
  getConversationById,
  humanTakeover,
  enableAI,
  replyAsAgent,
} from '../controllers/conversationController';
import { authenticateJWT } from '../middleware/authMiddleware';

const router = Router();

router.use(authenticateJWT);

router.get('/', getConversations);
router.get('/:id', getConversationById);
router.post('/:id/takeover', humanTakeover);
router.post('/:id/enable-ai', enableAI);
router.post('/:id/reply', replyAsAgent);

export default router;
