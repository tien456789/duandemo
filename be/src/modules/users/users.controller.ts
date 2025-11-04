/* eslint-disable prettier/prettier */
import type { NextFunction, Request, Response } from 'express';
import { UsersService } from './users.service';
import type { AuthenticatedRequest } from '@/middlewares/auth.middleware';

class UsersController {
  private usersService: UsersService;

  constructor() {
    this.usersService = new UsersService();
  }

  /**
   * @swagger
   * /api/v1/{env}/users/{username}/profile/visit:
   *   post:
   *     tags: [Users]
   *     summary: Record a visit to a user's profile
   *     security:
   *       - bearerAuth: []
   */
  recordProfileVisit = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const viewerId = req.user?.userId!;
      const { username } = req.params;

      const result = await this.usersService.recordProfileVisit(viewerId, username);
      res.json({ success: true, data: result });
    } catch (err) {
      next(err);
    }
  };

  /**
   * @swagger
   * /api/v1/{env}/users/profile/{username}:
   *   get:
   *     tags: [Users]
   *     summary: Get user profile by username
   *     parameters:
   *       - in: path
   *         name: username
   *         required: true
   *         schema:
   *           type: string
   */
  getUserProfile = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { username } = req.params;
      const requestUserId = (req as AuthenticatedRequest).user?.userId;
      
      const profile = await this.usersService.getUserProfile(username, requestUserId);
      res.json({ success: true, data: profile });
    } catch (err) {
      next(err);
    }
  };

  /**
   * @swagger
   * /api/v1/{env}/users/{username}/posts:
   *   get:
   *     tags: [Users]
   *     summary: Get user's posts with sorting
   *     security:
   *       - bearerAuth: []
   */
  getUserPosts = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { username } = req.params;
      const { sort = 'newest', page = '1', limit = '20' } = req.query;
      
      const result = await this.usersService.getUserPosts(
        username,
        sort as any,
        parseInt(page as string),
        parseInt(limit as string)
      );
      
      res.json({ success: true, data: result });
    } catch (err) {
      next(err);
    }
  };

  /**
   * @swagger
   * /api/v1/{env}/users/{username}/comments:
   *   get:
   *     tags: [Users]
   *     summary: Get user's comments
   *     security:
   *       - bearerAuth: []
   */
  getUserComments = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { username } = req.params;
      const { page = '1', limit = '20' } = req.query;
      
      const result = await this.usersService.getUserComments(
        username,
        parseInt(page as string),
        parseInt(limit as string)
      );
      
      res.json({ success: true, data: result });
    } catch (err) {
      next(err);
    }
  };

  /**
   * @swagger
   * /api/v1/{env}/users/me/saved:
   *   get:
   *     tags: [Users]
   *     summary: Get user's saved posts
   *     security:
   *       - bearerAuth: []
   */
  getSavedPosts = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId!;
      const { page = '1', limit = '20' } = req.query;
      
      const result = await this.usersService.getSavedPosts(
        userId,
        parseInt(page as string),
        parseInt(limit as string)
      );
      
      res.json({ success: true, data: result });
    } catch (err) {
      next(err);
    }
  };

  /**
   * @swagger
   * /api/v1/{env}/users/me/history:
   *   get:
   *     tags: [Users]
   *     summary: Get user's post viewing history
   *     security:
   *       - bearerAuth: []
   */
  getPostHistory = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId!;
      const { page = '1', limit = '20' } = req.query;
      
      const result = await this.usersService.getPostHistory(
        userId,
        parseInt(page as string),
        parseInt(limit as string)
      );
      
      res.json({ success: true, data: result });
    } catch (err) {
      next(err);
    }
  };

  /**
   * @swagger
   * /api/v1/{env}/users/me/upvoted:
   *   get:
   *     tags: [Users]
   *     summary: Get user's upvoted posts
   *     security:
   *       - bearerAuth: []
   */
  getUpvotedPosts = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId!;
      const { page = '1', limit = '20' } = req.query;
      
      const result = await this.usersService.getUpvotedPosts(
        userId,
        parseInt(page as string),
        parseInt(limit as string)
      );
      
      res.json({ success: true, data: result });
    } catch (err) {
      next(err);
    }
  };

  /**
   * @swagger
   * /api/v1/{env}/users/me/downvoted:
   *   get:
   *     tags: [Users]
   *     summary: Get user's downvoted posts
   *     security:
   *       - bearerAuth: []
   */
  getDownvotedPosts = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId!;
      const { page = '1', limit = '20' } = req.query;
      
      const result = await this.usersService.getDownvotedPosts(
        userId,
        parseInt(page as string),
        parseInt(limit as string)
      );
      
      res.json({ success: true, data: result });
    } catch (err) {
      next(err);
    }
  };

  /**
   * @swagger
   * /api/v1/{env}/users/me/avatar:
   *   put:
   *     tags: [Users]
   *     summary: Update user avatar
   *     security:
   *       - bearerAuth: []
   */
  updateAvatar = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId!;
      const { avatarUrl } = req.body;
      
      const result = await this.usersService.updateAvatar(userId, avatarUrl);
      res.json({ success: true, data: result });
    } catch (err) {
      next(err);
    }
  };

  /**
   * @swagger
   * /api/v1/{env}/users/me/banner:
   *   put:
   *     tags: [Users]
   *     summary: Update user banner
   *     security:
   *       - bearerAuth: []
   */
  updateBanner = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId!;
      const { bannerUrl } = req.body;
      
      const result = await this.usersService.updateBanner(userId, bannerUrl);
      res.json({ success: true, data: result });
    } catch (err) {
      next(err);
    }
  };

  /**
   * @swagger
   * /api/v1/{env}/users/me/profile:
   *   put:
   *     tags: [Users]
   *     summary: Update user profile information
   *     security:
   *       - bearerAuth: []
   */
  updateProfile = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId!;
      const { firstName, lastName, bio, phone } = req.body;
      
      const result = await this.usersService.updateProfile(userId, {
        firstName,
        lastName,
        bio,
        phone,
      });
      
      res.json({ success: true, data: result });
    } catch (err) {
      next(err);
    }
  };

  /**
   * @swagger
   * /api/v1/{env}/users/me/email/request-change:
   *   post:
   *     tags: [Users]
   *     summary: Request email change with verification code
   *     security:
   *       - bearerAuth: []
   */
  requestEmailChange = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId!;
      const { newEmail } = req.body;
      
      const result = await this.usersService.requestEmailChange(userId, newEmail);
      res.json({ success: true, data: result });
    } catch (err) {
      next(err);
    }
  };

  /**
   * @swagger
   * /api/v1/{env}/users/me/email/verify-change:
   *   post:
   *     tags: [Users]
   *     summary: Verify email change with code
   *     security:
   *       - bearerAuth: []
   */
  verifyEmailChange = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId!;
      const { code, newEmail } = req.body;
      
      const result = await this.usersService.verifyEmailChange(userId, code, newEmail);
      res.json({ success: true, data: result });
    } catch (err) {
      next(err);
    }
  };

  /**
   * @swagger
   * /api/v1/{env}/users/me/password:
   *   put:
   *     tags: [Users]
   *     summary: Change user password
   *     security:
   *       - bearerAuth: []
   */
  changePassword = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId!;
      const { oldPassword, newPassword } = req.body;
      
      const result = await this.usersService.changePassword(userId, oldPassword, newPassword);
      res.json({ success: true, data: result });
    } catch (err) {
      next(err);
    }
  };

  /**
   * @swagger
   * /api/v1/{env}/users/password/request-reset:
   *   post:
   *     tags: [Users]
   *     summary: Request password reset (forgot password)
   */
  requestPasswordReset = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { email } = req.body;
      
      const result = await this.usersService.requestPasswordReset(email);
      res.json({ success: true, data: result });
    } catch (err) {
      next(err);
    }
  };

  /**
   * @swagger
   * /api/v1/{env}/users/password/reset:
   *   post:
   *     tags: [Users]
   *     summary: Reset password with verification code
   */
  resetPassword = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { email, code, newPassword } = req.body;
      
      const result = await this.usersService.resetPassword(email, code, newPassword);
      res.json({ success: true, data: result });
    } catch (err) {
      next(err);
    }
  };

  /**
   * @swagger
   * /api/v1/{env}/users/{username}/follow:
   *   post:
   *     tags: [Users]
   *     summary: Follow a user
   *     security:
   *       - bearerAuth: []
   */
  followUser = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const followerId = req.user?.userId!;
      const { username } = req.params;
      
      const result = await this.usersService.followUser(followerId, username);
      res.json({ success: true, data: result });
    } catch (err) {
      next(err);
    }
  };

  /**
   * @swagger
   * /api/v1/{env}/users/{username}/unfollow:
   *   post:
   *     tags: [Users]
   *     summary: Unfollow a user
   *     security:
   *       - bearerAuth: []
   */
  unfollowUser = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const followerId = req.user?.userId!;
      const { username } = req.params;
      
      const result = await this.usersService.unfollowUser(followerId, username);
      res.json({ success: true, data: result });
    } catch (err) {
      next(err);
    }
  };

  /**
   * @swagger
   * /api/v1/{env}/users/{username}/is-following:
   *   get:
   *     tags: [Users]
   *     summary: Check if current user is following another user
   *     security:
   *       - bearerAuth: []
   */
  isFollowing = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const followerId = req.user?.userId!;
      const { username } = req.params;
      
      const result = await this.usersService.isFollowing(followerId, username);
      res.json({ success: true, data: result });
    } catch (err) {
      next(err);
    }
  };
}

export default new UsersController();
