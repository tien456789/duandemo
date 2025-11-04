/* eslint-disable prettier/prettier */
import { z } from 'zod';

export class AuthValidation {
  public static registerSchema = z.object({
    email: z.string().email('Email không hợp lệ'),
    username: z.string().min(3, 'Username phải có ít nhất 3 ký tự').max(50, 'Username không được quá 50 ký tự'),
    password: z.string().min(6, 'Mật khẩu phải có ít nhất 6 ký tự'),
    firstName: z.string().min(1, 'Tên không được để trống').max(100, 'Tên không được quá 100 ký tự'),
    lastName: z.string().min(1, 'Họ không được để trống').max(100, 'Họ không được quá 100 ký tự')
  });

  public static loginSchema = z.object({
    email: z.string().email('Email không hợp lệ'),
    password: z.string().min(1, 'Mật khẩu không được để trống')
  });

  public static refreshTokenSchema = z.object({
    refreshToken: z.string().min(1, 'Refresh token không được để trống')
  });
}
