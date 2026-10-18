import { Router, Request, Response } from 'express';

const router = Router();

router.post('/upload-photos', (req: Request, res: Response) => {
  res.json({
    success: true,
    uploadedPhotosCount: 4,
    timestamp: new Date().toISOString()
  });
});

export default router;
