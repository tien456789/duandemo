/* eslint-disable prettier/prettier */
import type { NextFunction, Request, Response } from 'express';
import { PostsService } from './posts.service';
import type { AuthenticatedRequest } from '@/middlewares/auth.middleware';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

class PostsController {
  private postsService: PostsService;

  constructor() {
    this.postsService = new PostsService();
  }

  /**
   * @swagger
   * /api/v1/{env}/posts:
   *   post:
   *     tags: [Posts]
   *     summary: Create a new post
   *     security:
   *       - bearerAuth: []
   */
  createPost = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId!;
      const { title, content, url, groupId, mediaIds } = req.body;

      // Convert mediaIds to media array if provided
      let media;
      if (mediaIds && mediaIds.length > 0) {
        // Fetch media details from MediaFile table
        const mediaFiles = await prisma.mediaFile.findMany({
          where: {
            id: { in: mediaIds }
          },
          select: {
            id: true,
            path: true,
            mediaType: true
          }
        });

        media = mediaFiles.map((file, index) => {
          // Use environment variable for base URL or default to localhost
          const baseUrl = process.env.BASE_URL || 'http://localhost:3000';
          
          return {
            url: `${baseUrl}/uploads/${file.path}`,
            mediaType: file.mediaType as 'IMAGE' | 'VIDEO' | 'AUDIO',
            order: index
          };
        });
      }

      const post = await this.postsService.createPost({
        title,
        content,
        url,
        authorId: userId,
        groupId,
        media,
      });

      res.status(201).json({ success: true, data: post });
    } catch (err) {
      next(err);
    }
  };

  /**
   * @swagger
   * /api/v1/{env}/posts/{id}:
   *   get:
   *     tags: [Posts]
   *     summary: Get post by ID
   */
  getPostById = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const userId = (req as AuthenticatedRequest).user?.userId;

      const post = await this.postsService.getPostById(id, userId);
      res.json({ success: true, data: post });
    } catch (err) {
      next(err);
    }
  };

  /**
   * @swagger
   * /api/v1/{env}/posts/feed:
   *   get:
   *     tags: [Posts]
   *     summary: Get posts feed with sorting (hot, new, top, rising)
   *     parameters:
   *       - in: query
   *         name: sort
   *         schema:
   *           type: string
   *           enum: [hot, new, top, rising]
   *       - in: query
   *         name: timeRange
   *         schema:
   *           type: string
   *           enum: [hour, day, week, month, year, all]
   */
  getFeed = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { sort, timeRange, page, limit } = req.query;
      const userId = (req as AuthenticatedRequest).user?.userId;

      const result = await this.postsService.getFeed({
        sort: sort as any,
        timeRange: timeRange as any,
        page: page ? parseInt(page as string) : undefined,
        limit: limit ? parseInt(limit as string) : undefined,
        userId,
      });

      res.json({ success: true, data: result });
    } catch (err) {
      next(err);
    }
  };

  /**
   * @swagger
   * /api/v1/{env}/posts/personalized:
   *   get:
   *     tags: [Posts]
   *     summary: Get personalized feed for user
   *     security:
   *       - bearerAuth: []
   */
  getPersonalizedFeed = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId!;
      const { page = '1', limit = '20' } = req.query;

      const result = await this.postsService.getPersonalizedFeed(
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
   * /api/v1/{env}/posts/recommended:
   *   get:
   *     tags: [Posts]
   *     summary: Get recommended posts for new users
   */
  getRecommendedPosts = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { page = '1', limit = '20' } = req.query;
      const userId = (req as AuthenticatedRequest).user?.userId;

      const result = await this.postsService.getRecommendedPosts(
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
   * /api/v1/{env}/posts/{id}:
   *   put:
   *     tags: [Posts]
   *     summary: Update post
   *     security:
   *       - bearerAuth: []
   */
  updatePost = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const userId = req.user?.userId!;
      const { title, content, url } = req.body;

      const post = await this.postsService.updatePost(id, userId, {
        title,
        content,
        url,
      });

      res.json({ success: true, data: post });
    } catch (err) {
      next(err);
    }
  };

  /**
   * @swagger
   * /api/v1/{env}/posts/{id}:
   *   delete:
   *     tags: [Posts]
   *     summary: Delete post
   *     security:
   *       - bearerAuth: []
   */
  deletePost = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const userId = req.user?.userId!;

      await this.postsService.deletePost(id, userId);
      res.json({ success: true, message: 'Bài viết đã được xóa' });
    } catch (err) {
      next(err);
    }
  };

  /**
   * @swagger
   * /api/v1/{env}/posts/{id}/view:
   *   post:
   *     tags: [Posts]
   *     summary: Increment post view count (public endpoint)
   */
  incrementPostView = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const userId = req.user?.userId; // Optional - for logged in users

      await this.postsService.incrementPostView(id, userId);
      res.json({ success: true });
    } catch (err) {
      next(err);
    }
  };

  /**
   * @swagger
   * /api/v1/{env}/posts/{id}/save:
   *   post:
   *     tags: [Posts]
   *     summary: Save or unsave post
   *     security:
   *       - bearerAuth: []
   */
  toggleSavePost = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const userId = req.user?.userId!;

      const result = await this.postsService.toggleSavePost(userId, id);
      res.json({ success: true, data: result });
    } catch (err) {
      next(err);
    }
  };
}

export default new PostsController();
