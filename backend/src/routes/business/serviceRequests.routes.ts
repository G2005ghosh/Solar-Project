import { Router, Request, Response } from 'express';
import { serviceRequestService } from '../../services/serviceRequest.service';

const router = Router();

router.get('/', async (req: Request, res: Response) => {
  const tickets = await serviceRequestService.getTickets();
  res.json(tickets);
});

router.post('/', async (req: Request, res: Response) => {
  const ticket = await serviceRequestService.createTicket(req.body);
  res.status(201).json(ticket);
});

export default router;
