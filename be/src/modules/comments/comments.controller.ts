/* eslint-disable prettier/prettier */
import type { NextFunction, Request, Response } from 'express';
import { CommentsService } from './comments.service';
import type { AuthenticatedRequest } from '@/middlewares/auth.middleware';

class CommentsController {
  private commentsService: CommentsService;

  constructor() {
    this.commentsService = new CommentsService();
  }

  /**
   * @swagger
   * /api/v1/{env}/comments:
   *   post:
   *     tags: [Comments]
   *     summary: Create a comment
   *     security:
   *       - bearerAuth: []
   */
  createComment = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId!;
      const { content, postId, parentId, media } = req.body;

      const comment = await this.commentsService.createComment({
        content,
        authorId: userId,
        postId,
        parentId,
        media,
      });

      res.status(201).json({ success: true, data: comment });
    } catch (err) {
      next(err);
    }
  };

  /**
   * @swagger
   * /api/v1/{env}/comments/post/{postId}:
   *   get:
   *     tags: [Comments]
   *     summary: Get comments for a post
   */
  getPostComments = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id: postId } = req.params; // Extract 'id' parameter and rename to 'postId'
      const { page = '1', limit = '20' } = req.query;
      const userId = (req as any).user?.userId; // Get userId from optional auth

      console.log('🔍 Backend getPostComments called with:', { postId, page, limit, userId });

      const result = await this.commentsService.getPostComments(
        postId,
        parseInt(page as string),
        parseInt(limit as string),
        userId
      );

      console.log('📝 Backend returning comments:', result.comments.length, 'for postId:', postId);
      res.json({ success: true, data: result });
    } catch (err) {
      next(err);
    }
  };

  /**
   * @swagger
   * /api/v1/{env}/comments/{commentId}/replies:
   *   get:
   *     tags: [Comments]
   *     summary: Get replies for a comment
   */
  getCommentReplies = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { commentId } = req.params;
      const { page = '1', limit = '10' } = req.query;

      const result = await this.commentsService.getCommentReplies(
        commentId,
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
   * /api/v1/{env}/comments/{id}:
   *   get:
   *     tags: [Comments]
   *     summary: Get comment by ID
   */
  getCommentById = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;

      const comment = await this.commentsService.getCommentById(id);
      res.json({ success: true, data: comment });
    } catch (err) {
      next(err);
    }
  };

  /**
   * @swagger
   * /api/v1/{env}/comments/{id}:
   *   put:
   *     tags: [Comments]
   *     summary: Update comment
   *     security:
   *       - bearerAuth: []
   */
  updateComment = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const userId = req.user?.userId!;
      const { content } = req.body;

      const comment = await this.commentsService.updateComment(id, userId, content);
      res.json({ success: true, data: comment });
    } catch (err) {
      next(err);
    }
  };

  /**
   * @swagger
   * /api/v1/{env}/comments/{id}:
   *   delete:
   *     tags: [Comments]
   *     summary: Delete comment
   *     security:
   *       - bearerAuth: []
   */
  deleteComment = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const userId = req.user?.userId!;

      const result = await this.commentsService.deleteComment(id, userId);
      res.json({ success: true, data: result });
    } catch (err) {
      next(err);
    }
  };
}

export default new CommentsController();

