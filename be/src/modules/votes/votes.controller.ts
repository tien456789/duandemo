/* eslint-disable prettier/prettier */
import type { NextFunction, Response } from 'express';
import { VotesService } from './votes.service';
import { VoteType } from '@prisma/client';
import type { AuthenticatedRequest } from '@/middlewares/auth.middleware';

class VotesController {
  private votesService: VotesService;

  constructor() {
    this.votesService = new VotesService();
  }

  /**
   * @swagger
   * /api/v1/{env}/votes/posts/{postId}:
   *   post:
   *     tags: [Votes]
   *     summary: Vote on a post
   *     security:
   *       - bearerAuth: []
   */
  votePost = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId!;
      const { postId } = req.params;
      const { type, voteType } = req.body; // Accept both "type" and "voteType"

      // Normalize the vote type
      let normalizedVoteType: string;
      if (type) {
        normalizedVoteType = type.toUpperCase();
      } else if (voteType) {
        normalizedVoteType = voteType.toUpperCase();
      } else {
        return res.status(400).json({
          success: false,
          message: 'Vote type is required',
        });
      }

      if (normalizedVoteType !== 'UPVOTE' && normalizedVoteType !== 'DOWNVOTE' && normalizedVoteType !== 'REMOVE') {
        return res.status(400).json({
          success: false,
          message: 'Invalid vote type. Must be UPVOTE, DOWNVOTE, or REMOVE',
        });
      }

      let result;
      if (normalizedVoteType === 'REMOVE') {
        // Remove existing vote
        result = await this.votesService.removePostVote(userId, postId);
      } else {
        result = await this.votesService.votePost(userId, postId, normalizedVoteType as VoteType);
      }
      res.json({ success: true, data: result });
    } catch (err) {
      next(err);
    }
  };

  /** Like a post (UPVOTE) */
  likePost = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId!;
      const { postId } = req.params;
      const result = await this.votesService.votePost(userId, postId, VoteType.UPVOTE);
      res.json({ success: true, data: result });
    } catch (err) {
      next(err);
    }
  };

  /** Unlike a post (remove UPVOTE if exists) */
  unlikePost = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId!;
      const { postId } = req.params;
      const result = await this.votesService.removePostUpvote(userId, postId);
      res.json({ success: true, data: result });
    } catch (err) {
      next(err);
    }
  };

  /**
   * @swagger
   * /api/v1/{env}/votes/comments/{commentId}:
   *   post:
   *     tags: [Votes]
   *     summary: Vote on a comment
   *     security:
   *       - bearerAuth: []
   */
  voteComment = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId!;
      const { commentId } = req.params;
      const { type, voteType } = req.body; // Accept both "type" and "voteType"

      // Normalize the vote type
      let normalizedVoteType: string;
      if (type) {
        normalizedVoteType = type.toUpperCase();
      } else if (voteType) {
        normalizedVoteType = voteType.toUpperCase();
      } else {
        return res.status(400).json({
          success: false,
          message: 'Vote type is required',
        });
      }

      if (normalizedVoteType !== 'UPVOTE' && normalizedVoteType !== 'DOWNVOTE') {
        return res.status(400).json({
          success: false,
          message: 'Invalid vote type. Must be UPVOTE or DOWNVOTE',
        });
      }

      const result = await this.votesService.voteComment(userId, commentId, normalizedVoteType as VoteType);
      res.json({ success: true, data: result });
    } catch (err) {
      next(err);
    }
  };

  /**
   * @swagger
   * /api/v1/{env}/votes/posts/{postId}/status:
   *   get:
   *     tags: [Votes]
   *     summary: Get user's vote status on a post
   *     security:
   *       - bearerAuth: []
   */
  getPostVoteStatus = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId!;
      const { postId } = req.params;

      const result = await this.votesService.getUserPostVote(userId, postId);
      res.json({ success: true, data: result });
    } catch (err) {
      next(err);
    }
  };

  /**
   * @swagger
   * /api/v1/{env}/votes/comments/{commentId}/status:
   *   get:
   *     tags: [Votes]
   *     summary: Get user's vote status on a comment
   *     security:
   *       - bearerAuth: []
   */
  getCommentVoteStatus = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId!;
      const { commentId } = req.params;

      const result = await this.votesService.getUserCommentVote(userId, commentId);
      res.json({ success: true, data: result });
    } catch (err) {
      next(err);
    }
  };
}

export default new VotesController();

