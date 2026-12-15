import { Router } from 'express';
import { getMe, login, logout, refresh } from '../controllers/authController.js';
import { loginValidator } from '../validators/authValidator.js';
import validateRequest from '../middleware/validateRequest.js';
import { authenticateAdmin } from '../middleware/authMiddleware.js';
import { verifyCsrf } from '../middleware/csrfMiddleware.js';
import { loginLimiter } from '../middleware/rateLimiters.js';

const router = Router();

router.post('/login', loginLimiter, loginValidator, validateRequest, login);
router.post('/refresh', verifyCsrf, refresh);
router.post('/logout', verifyCsrf, logout);
router.get('/me', authenticateAdmin, getMe);

export default router;
