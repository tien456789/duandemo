/* eslint-disable prettier/prettier */
import type { NextFunction, Request, Response } from 'express';
import { SearchService } from './search.service';

class SearchController {
  private searchService: SearchService;

  constructor() {
    this.searchService = new SearchService();
  }

  /**
   * @swagger
   * /api/v1/{env}/search:
   *   get:
   *     tags: [Search]
   *     summary: Unified search - tìm kiếm posts, groups và users cùng lúc
   *     parameters:
   *       - in: query
   *         name: q
   *         required: true
   *         schema:
   *           type: string
   *         description: Search query
   *       - in: query
   *         name: limit
   *         schema:
   *           type: integer
   *           default: 10
   *         description: Số lượng kết quả mỗi loại
   */
  unifiedSearch = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { q, limit = '10' } = req.query;

      if (!q) {
        return res.status(400).json({
          success: false,
          message: 'Search query is required',
        });
      }

      const result = await this.searchService.unifiedSearch(
        q as string,
        parseInt(limit as string)
      );

      // Format theo yêu cầu: [[posts], [groups], [users]]
      res.json({
        success: true,
        data: [
          result.posts,
          result.groups,
          result.users,
        ],
      });
    } catch (err) {
      next(err);
    }
  };

  /**
   * @swagger
   * /api/v1/{env}/search/posts:
   *   get:
   *     tags: [Search]
   *     summary: Tìm kiếm chỉ posts
   *     parameters:
   *       - in: query
   *         name: q
   *         required: true
   *         schema:
   *           type: string
   */
  searchPosts = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { q, page = '1', limit = '20' } = req.query;

      if (!q) {
        return res.status(400).json({
          success: false,
          message: 'Search query is required',
        });
      }

      const result = await this.searchService.searchPosts(
        q as string,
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
   * /api/v1/{env}/search/groups:
   *   get:
   *     tags: [Search]
   *     summary: Tìm kiếm chỉ groups
   *     parameters:
   *       - in: query
   *         name: q
   *         required: true
   *         schema:
   *           type: string
   */
  searchGroups = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { q, page = '1', limit = '20' } = req.query;

      if (!q) {
        return res.status(400).json({
          success: false,
          message: 'Search query is required',
        });
      }

      const result = await this.searchService.searchGroups(
        q as string,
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
   * /api/v1/{env}/search/users:
   *   get:
   *     tags: [Search]
   *     summary: Tìm kiếm chỉ users
   *     parameters:
   *       - in: query
   *         name: q
   *         required: true
   *         schema:
   *           type: string
   */
  searchUsers = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { q, page = '1', limit = '20' } = req.query;

      if (!q) {
        return res.status(400).json({
          success: false,
          message: 'Search query is required',
        });
      }

      const result = await this.searchService.searchUsers(
        q as string,
        parseInt(page as string),
        parseInt(limit as string)
      );

      res.json({ success: true, data: result });
    } catch (err) {
      next(err);
    }
  };
}

export default new SearchController();

