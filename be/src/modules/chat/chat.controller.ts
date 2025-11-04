/* eslint-disable prettier/prettier */
import type { NextFunction, Response } from 'express';
import { ChatService } from './chat.service';
import type { AuthenticatedRequest } from '@/middlewares/auth.middleware';

class ChatController {
  private chatService: ChatService;

  constructor() {
    this.chatService = new ChatService();
  }

  createChatByUsername = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId!;
      const { username } = req.body;

      const chatRoom = await this.chatService.createChatByUsername(userId, username);
      res.status(201).json({ success: true, data: chatRoom });
    } catch (err) {
      next(err);
    }
  };

  getUserChatRooms = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId!;
      const { page = '1', limit = '20' } = req.query;

      const result = await this.chatService.getUserChatRooms(
        userId,
        parseInt(page as string),
        parseInt(limit as string)
      );

      res.json({ success: true, data: result });
    } catch (err) {
      next(err);
    }
  };

  sendMessage = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId!;
      const { chatRoomId, content } = req.body;

      const message = await this.chatService.sendMessage(userId, chatRoomId, content);
      res.status(201).json({ success: true, data: message });
    } catch (err) {
      next(err);
    }
  };

  getChatMessages = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId!;
      const { chatRoomId } = req.params;
      const { page = '1', limit = '50' } = req.query;

      const result = await this.chatService.getChatMessages(
        userId,
        chatRoomId,
        parseInt(page as string),
        parseInt(limit as string)
      );

      res.json({ success: true, data: result });
    } catch (err) {
      next(err);
    }
  };
}

export default new ChatController();

