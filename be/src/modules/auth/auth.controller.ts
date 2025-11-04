/* eslint-disable prettier/prettier */
import type { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { AuthValidation } from './auth.validation';

export class AuthController {
  private readonly authService: AuthService;

  constructor() {
    this.authService = new AuthService();
  }

  /**
   * @swagger
   * /api/auth/register:
   *   post:
   *     tags: [Auth]
   *     summary: Đăng ký tài khoản mới
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - email
   *               - username
   *               - password
   *               - firstName
   *               - lastName
   *             properties:
   *               email:
   *                 type: string
   *               username:
   *                 type: string
   *               password:
   *                 type: string
   *               firstName:
   *                 type: string
   *               lastName:
   *                 type: string
   */
  public register = async (req: Request, res: Response): Promise<void> => {
    try {
      const validatedData = AuthValidation.registerSchema.parse(req.body);
      const result = await this.authService.register(validatedData);
      
      res.status(201).json({
        success: true,
        message: 'Đăng ký thành công',
        data: result
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error instanceof Error ? error.message : 'Đăng ký thất bại'
      });
    }
  };

  /**
   * @swagger
   * /api/auth/login:
   *   post:
   *     tags: [Auth]
   *     summary: Đăng nhập
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - email
   *               - password
   *             properties:
   *               email:
   *                 type: string
   *               password:
   *                 type: string
   */
  public login = async (req: Request, res: Response): Promise<void> => {
    try {
      const validatedData = AuthValidation.loginSchema.parse(req.body);
      const result = await this.authService.login(validatedData);
      
      res.status(200).json({
        success: true,
        message: 'Đăng nhập thành công',
        data: result
      });
    } catch (error) {
      res.status(401).json({
        success: false,
        message: error instanceof Error ? error.message : 'Đăng nhập thất bại'
      });
    }
  };

  /**
   * @swagger
   * /api/auth/refresh:
   *   post:
   *     tags: [Auth]
   *     summary: Làm mới token
   *     security:
   *       - bearerAuth: []
   */
  public refreshToken = async (req: Request, res: Response): Promise<void> => {
    try {
      const { refreshToken } = req.body;
      const result = await this.authService.refreshToken(refreshToken);
      
      res.status(200).json({
        success: true,
        message: 'Làm mới token thành công',
        data: result
      });
    } catch (error) {
      res.status(401).json({
        success: false,
        message: error instanceof Error ? error.message : 'Làm mới token thất bại'
      });
    }
  };

  /**
   * @swagger
   * /api/auth/logout:
   *   post:
   *     tags: [Auth]
   *     summary: Đăng xuất
   *     security:
   *       - bearerAuth: []
   */
  public logout = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      await this.authService.logout(userId);
      
      res.status(200).json({
        success: true,
        message: 'Đăng xuất thành công'
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error instanceof Error ? error.message : 'Đăng xuất thất bại'
      });
    }
  };
}
