import { Router } from 'express';
import { 
  getBillingStatements, 
  createBillingStatement, 
  deleteBillingStatement 
} from '../../controllers/billing.controller';

const router = Router();

router.get('/', getBillingStatements);
router.post('/', createBillingStatement);
router.delete('/:id', deleteBillingStatement);

export default router;
