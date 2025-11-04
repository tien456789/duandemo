import { z } from 'zod';

export class PostsValidation {
  public static createPostSchema = z.object({
    title: z.string().min(1, 'Tiêu đề không được để trống').max(255, 'Tiêu đề không được quá 255 ký tự'),
    content: z.string().min(1, 'Nội dung không được để trống'),
    mediaUrl: z.string().url('URL media không hợp lệ').optional(),
    mediaType: z.enum(['IMAGE', 'VIDEO', 'AUDIO']).optional(),
    tags: z.array(z.string().min(1, 'Tag không được để trống')).optional()
  });

  public static updatePostSchema = z.object({
    title: z.string().min(1, 'Tiêu đề không được để trống').max(255, 'Tiêu đề không được quá 255 ký tự').optional(),
    content: z.string().min(1, 'Nội dung không được để trống').optional(),
    mediaUrl: z.string().url('URL media không hợp lệ').optional(),
    mediaType: z.enum(['IMAGE', 'VIDEO', 'AUDIO']).optional(),
    tags: z.array(z.string().min(1, 'Tag không được để trống')).optional()
  });

  public static createCommentSchema = z.object({
    content: z.string().min(1, 'Nội dung comment không được để trống'),
    parentId: z.string().optional() // Cho phép reply comment
  });
}
