import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import { getCloudinarySignature } from '../controllers/mediaController.js';

const router = express.Router();

router.get('/sign', protect, getCloudinarySignature);

export default router;
