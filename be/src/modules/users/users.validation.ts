/* eslint-disable prettier/prettier */
import { z } from 'zod';

export class UsersValidation {
  public static updateProfileSchema = z.object({
    firstName: z.string().min(1, 'Tên không được để trống').max(100, 'Tên không được quá 100 ký tự').optional(),
    lastName: z.string().min(1, 'Họ không được để trống').max(100, 'Họ không được quá 100 ký tự').optional(),
    bio: z.string().max(500, 'Bio không được quá 500 ký tự').optional(),
    avatar: z.string().url('URL avatar không hợp lệ').optional()
  });
}
