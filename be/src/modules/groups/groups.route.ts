/* eslint-disable prettier/prettier */
import { Router } from 'express';
import groupsController from './groups.controller';
import { authenticateToken, optionalAuth } from '@/middlewares/auth.middleware';

const router = Router();

// Public routes
router.get('/', groupsController.getGroups);
router.get('/:id', optionalAuth, groupsController.getGroupById);
router.get('/:id/members', groupsController.getGroupMembers);
router.get('/:id/posts', groupsController.getGroupPosts);

// Protected routes
router.use(authenticateToken);

router.post('/', groupsController.createGroup);
router.put('/:id', groupsController.updateGroup);
router.post('/:id/join', groupsController.joinGroup);
router.post('/:id/leave', groupsController.leaveGroup);
router.get('/me/joined', groupsController.getUserGroups);

export default router;

