/* eslint-disable prettier/prettier */
import type { NextFunction, Response } from 'express';
import { NotificationsService } from './notifications.service';
import type { AuthenticatedRequest } from '@/middlewares/auth.middleware';

class NotificationsController {
  private notificationsService: NotificationsService;

  constructor() {
    this.notificationsService = new NotificationsService();
  }

  getUserNotifications = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId!;
      const { page = '1', limit = '20' } = req.query;

      const result = await this.notificationsService.getUserNotifications(
        userId,
        parseInt(page as string),
        parseInt(limit as string)
      );

      res.json({ success: true, data: result });
    } catch (err) {
      next(err);
    }
  };

  markAsRead = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId!;
      const { id } = req.params;

      const result = await this.notificationsService.markAsRead(id, userId);
      res.json({ success: true, data: result });
    } catch (err) {
      next(err);
    }
  };

  markAllAsRead = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId!;

      const result = await this.notificationsService.markAllAsRead(userId);
      res.json({ success: true, data: result });
    } catch (err) {
      next(err);
    }
  };

  deleteNotification = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId!;
      const { id } = req.params;

      const result = await this.notificationsService.deleteNotification(id, userId);
      res.json({ success: true, data: result });
    } catch (err) {
      next(err);
    }
  };
}

export default new NotificationsController();

