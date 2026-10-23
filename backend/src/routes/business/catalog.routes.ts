import { Router, Request, Response } from 'express';

const router = Router();

router.get('/', (req: Request, res: Response) => {
  res.json([
    { id: 'CAT-01', name: '540W Mono PERC Half-Cut Module', category: 'Solar Panels', brand: 'Waaree', price: 12500, stock: 450 },
    { id: 'CAT-02', name: '10 kW Hybrid Three Phase Inverter', category: 'Inverters', brand: 'SolarEdge', price: 68000, stock: 24 },
    { id: 'CAT-03', name: 'Anodized Aluminum Elevated Structure', category: 'Structures', brand: 'ApnaSolar Pro', price: 1800, stock: 1200 }
  ]);
});

export default router;
