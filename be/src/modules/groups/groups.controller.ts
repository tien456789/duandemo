/* eslint-disable prettier/prettier */
import type { NextFunction, Request, Response } from 'express';
import { GroupsService } from './groups.service';
import type { AuthenticatedRequest } from '@/middlewares/auth.middleware';

class GroupsController {
  private groupsService: GroupsService;

  constructor() {
    this.groupsService = new GroupsService();
  }

  /**
   * @swagger
   * /api/v1/{env}/groups:
   *   post:
   *     tags: [Groups]
   *     summary: Create a new group
   *     security:
   *       - bearerAuth: []
   */
  createGroup = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId!;
      const { name, description, avatar, banner, isPublic } = req.body;

      const group = await this.groupsService.createGroup({
        name,
        description,
        avatar,
        banner,
        isPublic,
        creatorId: userId,
      });

      res.status(201).json({ success: true, data: group });
    } catch (err) {
      next(err);
    }
  };

  /**
   * @swagger
   * /api/v1/{env}/groups/{id}:
   *   get:
   *     tags: [Groups]
   *     summary: Get group by ID
   */
  getGroupById = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const userId = (req as AuthenticatedRequest).user?.userId;

      const group = await this.groupsService.getGroupById(id, userId);
      res.json({ success: true, data: group });
    } catch (err) {
      next(err);
    }
  };

  /**
   * @swagger
   * /api/v1/{env}/groups:
   *   get:
   *     tags: [Groups]
   *     summary: Get all groups with filtering
   */
  getGroups = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { search, publicOnly, page, limit } = req.query;

      const result = await this.groupsService.getGroups({
        search: search as string,
        publicOnly: publicOnly === 'true',
        page: page ? parseInt(page as string) : undefined,
        limit: limit ? parseInt(limit as string) : undefined,
      });

      res.json({ success: true, data: result });
    } catch (err) {
      next(err);
    }
  };

  /**
   * @swagger
   * /api/v1/{env}/groups/{id}:
   *   put:
   *     tags: [Groups]
   *     summary: Update group (admin only)
   *     security:
   *       - bearerAuth: []
   */
  updateGroup = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const userId = req.user?.userId!;
      const { name, description, avatar, banner, isPublic } = req.body;

      const group = await this.groupsService.updateGroup(id, userId, {
        name,
        description,
        avatar,
        banner,
        isPublic,
      });

      res.json({ success: true, data: group });
    } catch (err) {
      next(err);
    }
  };

  /**
   * @swagger
   * /api/v1/{env}/groups/{id}/join:
   *   post:
   *     tags: [Groups]
   *     summary: Join a group
   *     security:
   *       - bearerAuth: []
   */
  joinGroup = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const userId = req.user?.userId!;

      const result = await this.groupsService.joinGroup(userId, id);
      res.json({ success: true, data: result });
    } catch (err) {
      next(err);
    }
  };

  /**
   * @swagger
   * /api/v1/{env}/groups/{id}/leave:
   *   post:
   *     tags: [Groups]
   *     summary: Leave a group
   *     security:
   *       - bearerAuth: []
   */
  leaveGroup = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const userId = req.user?.userId!;

      const result = await this.groupsService.leaveGroup(userId, id);
      res.json({ success: true, data: result });
    } catch (err) {
      next(err);
    }
  };

  /**
   * @swagger
   * /api/v1/{env}/groups/{id}/members:
   *   get:
   *     tags: [Groups]
   *     summary: Get group members
   */
  getGroupMembers = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const { page = '1', limit = '20' } = req.query;

      const result = await this.groupsService.getGroupMembers(
        id,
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
   * /api/v1/{env}/groups/{id}/posts:
   *   get:
   *     tags: [Groups]
   *     summary: Get group posts with sorting
   */
  getGroupPosts = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const { sort = 'top', page = '1', limit = '20' } = req.query;

      const result = await this.groupsService.getGroupPosts(
        id,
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
   * /api/v1/{env}/groups/me/joined:
   *   get:
   *     tags: [Groups]
   *     summary: Get user's joined groups
   *     security:
   *       - bearerAuth: []
   */
  getUserGroups = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId!;
      const { page = '1', limit = '20' } = req.query;

      const result = await this.groupsService.getUserGroups(
        userId,
        parseInt(page as string),
        parseInt(limit as string)
      );

      res.json({ success: true, data: result });
    } catch (err) {
      next(err);
    }
  };
}

export default new GroupsController();

