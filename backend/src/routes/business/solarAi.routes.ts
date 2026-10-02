import { Router } from 'express';

const router = Router();

// Solar AI query endpoint
router.post('/query', async (req, res) => {
  const { prompt } = req.body;
  res.json({
    success: true,
    reply: `Solar AI processing: "${prompt || 'General inquiry'}"`,
  });
});

export default router;
