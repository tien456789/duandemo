/* eslint-disable prettier/prettier */
import { Router } from 'express';
import notificationsController from './notifications.controller';
import { authenticateToken } from '@/middlewares/auth.middleware';

const router = Router();

router.use(authenticateToken);

router.get('/', notificationsController.getUserNotifications);
router.put('/:id/read', notificationsController.markAsRead);
router.put('/read-all', notificationsController.markAllAsRead);
router.delete('/:id', notificationsController.deleteNotification);

export default router;

