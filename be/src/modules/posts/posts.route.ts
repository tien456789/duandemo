/* eslint-disable prettier/prettier */
import { Router } from 'express';
import postsController from './posts.controller';
import commentsController from '../comments/comments.controller';
import { authenticateToken, optionalAuth } from '@/middlewares/auth.middleware';

const router = Router();

// Public routes (with optional auth for tracking)
router.get('/feed', optionalAuth, postsController.getFeed);
router.get('/recommended', optionalAuth, postsController.getRecommendedPosts);
router.get('/:id/comments', optionalAuth, commentsController.getPostComments); // Must be before /:id
router.post('/:id/view', optionalAuth, postsController.incrementPostView); // Must be before /:id
router.get('/:id', optionalAuth, postsController.getPostById);

// Protected routes - require authentication
router.use(authenticateToken);

router.post('/', postsController.createPost);
router.get('/personalized/feed', postsController.getPersonalizedFeed);
router.put('/:id', postsController.updatePost);
router.delete('/:id', postsController.deletePost);
router.post('/:id/save', postsController.toggleSavePost);

export default router;
