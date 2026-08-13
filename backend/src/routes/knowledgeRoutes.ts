import { Router } from 'express';
import {
  getKnowledgeEntries,
  createKnowledgeEntry,
  updateKnowledgeEntry,
  deleteKnowledgeEntry,
} from '../controllers/knowledgeController';
import { authenticateJWT } from '../middleware/authMiddleware';

const router = Router();

router.use(authenticateJWT);

router.get('/', getKnowledgeEntries);
router.post('/', createKnowledgeEntry);
router.put('/:id', updateKnowledgeEntry);
router.delete('/:id', deleteKnowledgeEntry);

export default router;
