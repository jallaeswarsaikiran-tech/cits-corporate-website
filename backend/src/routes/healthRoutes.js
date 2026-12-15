import { Router } from 'express';

const router = Router();

router.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'CITS Corporate API is running',
    data: {
      service: 'cits-backend',
      status: 'ok',
      timestamp: new Date().toISOString(),
    },
  });
});

export default router;
