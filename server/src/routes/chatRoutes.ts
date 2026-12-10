import express from 'express';
import { getChatRooms, getChatMessages, sendMessage } from '../controllers/chatController';
import { protect, authorize } from '../middleware/auth';

const router = express.Router();

router.get('/rooms', protect, authorize('admin', 'staff'), getChatRooms);
router.get('/:roomId/messages', protect, getChatMessages);
router.post('/:roomId/messages', protect, sendMessage);

export default router;
