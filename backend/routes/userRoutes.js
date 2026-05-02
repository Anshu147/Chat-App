import express from 'express';
import { sendRequest, acceptRequest, getContactsAndRequests } from '../controllers/userController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/send-request', protect, sendRequest);
router.post('/accept-request', protect, acceptRequest);
router.get('/contacts', protect, getContactsAndRequests);

export default router;
