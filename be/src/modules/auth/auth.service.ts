/* eslint-disable prettier/prettier */
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const prisma = new PrismaClient();

export class AuthService {
  private readonly JWT_SECRET = process.env.JWT_SECRET ?? 'your-secret-key';
  private readonly JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET ?? 'your-refresh-secret-key';
  private readonly JWT_EXPIRES_IN = '7d';
  private readonly JWT_REFRESH_EXPIRES_IN = '30d';

  public async register(data: any) {
    const { email, username, password, firstName, lastName } = data;

    // Kiểm tra email và username đã tồn tại
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { email },
          { username }
        ]
      }
    });

    if (existingUser) {
      throw new Error('Email hoặc username đã tồn tại');
    }

    // Hash password
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Tạo user mới
    const user = await prisma.user.create({
      data: {
        email,
        username,
        password: hashedPassword,
        firstName,
        lastName
      },
      select: {
        id: true,
        email: true,
        username: true,
        firstName: true,
        lastName: true,
        avatar: true,
        bio: true,
        isVerified: true,
        role: true,
        createdAt: true
      }
    });

    // Tạo tokens
    const tokens = this.generateTokens(user.id);

    return {
      user,
      ...tokens
    };
  }

  public async login(data: any) {
    const { email, password } = data;

    // Tìm user theo email
    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        username: true,
        password: true,
        firstName: true,
        lastName: true,
        avatar: true,
        bio: true,
        isVerified: true,
        isActive: true,
        role: true,
        createdAt: true
      }
    });

    if (!user) {
      throw new Error('Email hoặc mật khẩu không đúng');
    }

    if (!user.isActive) {
      throw new Error('Tài khoản đã bị khóa');
    }

    // Kiểm tra password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new Error('Email hoặc mật khẩu không đúng');
    }

    // Tạo tokens
    const tokens = this.generateTokens(user.id);

    // Loại bỏ password khỏi response
    const { password: _, ...userWithoutPassword } = user;

    return {
      user: userWithoutPassword,
      ...tokens
    };
  }

  public async refreshToken(refreshToken: string) {
    try {
      // Verify refresh token
      const decoded = jwt.verify(refreshToken, this.JWT_REFRESH_SECRET) as any;
      
      // Kiểm tra user có tồn tại
      const user = await prisma.user.findUnique({
        where: { id: decoded.userId },
        select: {
          id: true,
          isActive: true
        }
      });

      if (!user?.isActive) {
        throw new Error('Token không hợp lệ');
      }

      // Tạo tokens mới
      const tokens = this.generateTokens(user.id);

      return tokens;
    } catch (error) {
      throw new Error('Token không hợp lệ');
    }
  }

  public async logout(userId: string) {
    // Trong thực tế, bạn có thể lưu blacklist token hoặc sử dụng Redis
    // Để đơn giản, chúng ta chỉ return success
    return { success: true };
  }

  private generateTokens(userId: string) {
    const accessToken = jwt.sign(
      { userId },
      this.JWT_SECRET,
      { expiresIn: this.JWT_EXPIRES_IN }
    );

    const refreshToken = jwt.sign(
      { userId },
      this.JWT_REFRESH_SECRET,
      { expiresIn: this.JWT_REFRESH_EXPIRES_IN }
    );

    return {
      accessToken,
      refreshToken,
      expiresIn: this.JWT_EXPIRES_IN
    };
  }

  public verifyToken(token: string) {
    try {
      return jwt.verify(token, this.JWT_SECRET) as any;
    } catch (error) {
      throw new Error('Token không hợp lệ');
    }
  }
}
