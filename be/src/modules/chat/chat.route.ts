/* eslint-disable prettier/prettier */
import { Router } from 'express';
import chatController from './chat.controller';
import { authenticateToken } from '@/middlewares/auth.middleware';

const router = Router();

router.use(authenticateToken);

router.post('/create', chatController.createChatByUsername);
router.get('/rooms', chatController.getUserChatRooms);
router.post('/messages', chatController.sendMessage);
router.get('/rooms/:chatRoomId/messages', chatController.getChatMessages);

export default router;

