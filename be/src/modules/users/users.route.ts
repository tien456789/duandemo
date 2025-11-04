/* eslint-disable prettier/prettier */
import { Router } from 'express';
import usersController from './users.controller';
import { authenticateToken } from '@/middlewares/auth.middleware';

const router = Router();

// Public routes
router.get('/profile/:username', usersController.getUserProfile);
router.get('/:username/posts', usersController.getUserPosts);
router.get('/:username/comments', usersController.getUserComments);

// Password reset (public)
router.post('/password/request-reset', usersController.requestPasswordReset);
router.post('/password/reset', usersController.resetPassword);

// Protected routes - require authentication
router.use(authenticateToken);

// User's own data
router.get('/me/saved', usersController.getSavedPosts);
router.get('/me/history', usersController.getPostHistory);
router.get('/me/upvoted', usersController.getUpvotedPosts);
router.get('/me/downvoted', usersController.getDownvotedPosts);

// Record profile visit
router.post('/:username/profile/visit', usersController.recordProfileVisit);

// Update profile
router.put('/me/avatar', usersController.updateAvatar);
router.put('/me/banner', usersController.updateBanner);
router.put('/me/profile', usersController.updateProfile);

// Email change
router.post('/me/email/request-change', usersController.requestEmailChange);
router.post('/me/email/verify-change', usersController.verifyEmailChange);

// Password change
router.put('/me/password', usersController.changePassword);

// Follow/Unfollow
router.post('/:username/follow', usersController.followUser);
router.post('/:username/unfollow', usersController.unfollowUser);
router.get('/:username/is-following', usersController.isFollowing);

export default router;
