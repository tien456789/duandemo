/* eslint-disable prettier/prettier */
import { Router } from 'express';
import commentsController from './comments.controller';
import { authenticateToken } from '@/middlewares/auth.middleware';

const router = Router();

// Public routes
router.get('/post/:postId', commentsController.getPostComments);
router.get('/:commentId/replies', commentsController.getCommentReplies);
router.get('/:id', commentsController.getCommentById);

// Protected routes
router.use(authenticateToken);

router.post('/', commentsController.createComment);
router.put('/:id', commentsController.updateComment);
router.delete('/:id', commentsController.deleteComment);

export default router;

