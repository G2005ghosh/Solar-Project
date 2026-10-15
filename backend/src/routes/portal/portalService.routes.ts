import { Router } from 'express';
import { 
  getServiceTickets, 
  createServiceTicket, 
  deleteServiceTicket 
} from '../../controllers/serviceTicket.controller';

const router = Router();

router.get('/', getServiceTickets);
router.post('/', createServiceTicket);
router.delete('/:id', deleteServiceTicket);

export default router;
