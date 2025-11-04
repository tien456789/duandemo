/* eslint-disable prettier/prettier */
import fs from 'fs';
import path from 'path';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class UploadService {
  public async saveFileInfo(fileInfo: {
    filename: string;
    originalname: string;
    mimetype: string;
    size: number;
    path: string;
    mediaType: 'IMAGE' | 'VIDEO' | 'AUDIO';
  }) {
    // Lưu thông tin file vào database
    const savedFile = await prisma.mediaFile.create({
      data: {
        filename: fileInfo.filename,
        originalname: fileInfo.originalname,
        mimetype: fileInfo.mimetype,
        size: BigInt(fileInfo.size), // Convert to BigInt for database
        path: fileInfo.path,
        mediaType: fileInfo.mediaType
      }
    });

    return savedFile;
  }

  public async getFileInfo(filename: string) {
    return prisma.mediaFile.findUnique({
      where: { filename }
    });
  }

  public async deleteFile(filename: string) {
    // Lấy thông tin file từ database
    const fileInfo = await prisma.mediaFile.findUnique({
      where: { filename }
    });

    if (!fileInfo) {
      throw new Error('Không tìm thấy file');
    }

    // Xóa file vật lý
    const filePath = path.join(process.cwd(), fileInfo.path);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    // Xóa record từ database
    await prisma.mediaFile.delete({
      where: { filename }
    });

    return { success: true };
  }

  public async getFilesByType(mediaType: 'IMAGE' | 'VIDEO' | 'AUDIO', page = 1, limit = 10) {
    const skip = (page - 1) * limit;

    const [files, total] = await Promise.all([
      prisma.mediaFile.findMany({
        where: { mediaType },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit
      }),
      prisma.mediaFile.count({
        where: { mediaType }
      })
    ]);

    return {
      files: files.map(file => ({
        ...file,
        size: Number(file.size), // Convert BigInt to Number
        url: `/uploads/${file.filename as string}`
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  public async getFilesByUser(userId: string, page = 1, limit = 10) {
    const skip = (page - 1) * limit;

    const [files, total] = await Promise.all([
      prisma.mediaFile.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit
      }),
      prisma.mediaFile.count({
        where: { userId }
      })
    ]);

    return {
      files: files.map(file => ({
        ...file,
        size: Number(file.size), // Convert BigInt to Number
        url: `/uploads/${file.filename as string}`
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    };
  }
}
