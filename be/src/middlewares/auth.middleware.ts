/* eslint-disable import/order */
/* eslint-disable prettier/prettier */
import type { Request, Response, NextFunction } from 'express';
import { AuthService } from '../modules/auth/auth.service';

const authService = new AuthService();

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    userId: string;
  };
}

export const authenticateToken = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    console.log('🔍 Auth header:', authHeader);
    const token = authHeader?.split(' ')[1]; // Bearer TOKEN
    console.log('🔑 Extracted token:', token ? 'Present' : 'Missing');

    if (!token) {
      console.log('❌ No token provided');
      res.status(401).json({
        success: false,
        message: 'Token không được cung cấp'
      });
      return;
    }

    const decoded = authService.verifyToken(token);
    console.log('✅ Token verified, user:', decoded);
    req.user = decoded;
    next();
  } catch (error) {
    console.log('❌ Token verification failed:', error);
    res.status(403).json({
      success: false,
      message: 'Token không hợp lệ'
    });
  }
};

export const optionalAuth = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader?.split(' ')[1];

    if (token) {
      const decoded = authService.verifyToken(token);
      req.user = decoded;
    }
    next();
  } catch (error) {
    // Không throw error, chỉ tiếp tục mà không có user
    next();
  }
};
