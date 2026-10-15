import { Router } from 'express';
import { 
  getQuotations, 
  createQuotation, 
  payAdvance, 
  deleteQuotation 
} from '../../controllers/quotation.controller';

const router = Router();

router.get('/', getQuotations);
router.post('/', createQuotation);
router.post('/:id/pay-advance', payAdvance);
router.delete('/:id', deleteQuotation);

export default router;
