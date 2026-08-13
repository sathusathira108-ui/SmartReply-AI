import { Router } from 'express';
import { getCustomers, getCustomerById } from '../controllers/customerController';
import { authenticateJWT } from '../middleware/authMiddleware';

const router = Router();

router.use(authenticateJWT);

router.get('/', getCustomers);
router.get('/:id', getCustomerById);

export default router;
