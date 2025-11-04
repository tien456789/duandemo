/* eslint-disable prettier/prettier */
import { Router } from 'express';
import votesController from './votes.controller';
import { authenticateToken } from '@/middlewares/auth.middleware';

const router = Router();

// All vote routes require authentication
router.use(authenticateToken);

router.post('/posts/:postId', votesController.votePost);
router.post('/posts/:postId/like', votesController.likePost);
router.delete('/posts/:postId/like', votesController.unlikePost);
router.post('/comments/:commentId', votesController.voteComment);
router.get('/posts/:postId/status', votesController.getPostVoteStatus);
router.get('/comments/:commentId/status', votesController.getCommentVoteStatus);

export default router;

