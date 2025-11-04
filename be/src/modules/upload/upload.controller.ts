/* eslint-disable @typescript-eslint/consistent-type-imports */
/* eslint-disable prettier/prettier */
import { Request, Response } from 'express';
import { getMediaType } from '../../middlewares/upload.middleware';
import { UploadService } from './upload.service';

export class UploadController {
  private readonly uploadService: UploadService;

  constructor() {
    this.uploadService = new UploadService();
  }

  /**
   * @swagger
   * /api/upload/single:
   *   post:
   *     tags: [Upload]
   *     summary: Upload một file
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         multipart/form-data:
   *           schema:
   *             type: object
   *             properties:
   *               file:
   *                 type: string
   *                 format: binary
   *                 description: File cần upload (hình ảnh, video, audio)
   */
  public uploadSingle = async (
    req: Request,
    res: Response
  ): Promise<void> => {
    try {
      if (!req.file) {
        res.status(400).json({
          success: false,
          message: 'Không có file nào được upload',
        });
        return;
      }

      const fileInfo = {
        filename: req.file.filename,
        originalname: req.file.originalname,
        mimetype: req.file.mimetype,
        size: req.file.size,
        path: req.file.filename, // Use filename instead of full path
        mediaType: getMediaType(req.file.mimetype),
      };

      const result = await this.uploadService.saveFileInfo(fileInfo);

      const baseUrl =  'http://localhost:3000';
      
      res.status(200).json({
        success: true,
        message: 'Upload file thành công',
        data: {
          fileId: result.id,
          filename: result.filename,
          originalname: result.originalname,
          mediaType: result.mediaType,
          url: `${baseUrl}/uploads/${result.filename as string}`,
          size: Number(result.size), // Convert BigInt to Number
        },
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error instanceof Error ? error.message : 'Lỗi khi upload file',
      });
    }
  };

  /**
   * @swagger
   * /api/upload/multiple:
   *   post:
   *     tags: [Upload]
   *     summary: Upload nhiều file
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         multipart/form-data:
   *           schema:
   *             type: object
   *             properties:
   *               files:
   *                 type: array
   *                 items:
   *                   type: string
   *                   format: binary
   *                 description: Danh sách files cần upload
   */
  public uploadMultiple = async (
    req: Request,
    res: Response
  ): Promise<void> => {
    try {
      if (!req.files || (Array.isArray(req.files) && req.files.length === 0)) {
        res.status(400).json({
          success: false,
          message: 'Không có file nào được upload',
        });
        return;
      }

      const files = Array.isArray(req.files) ? req.files : [req.files];
      const uploadResults: Array<{
        fileId: string;
        filename: string;
        originalname: string;
        mediaType: string;
        url: string;
        size: number;
      }> = [];

      for (const file of files) {
        const fileInfo = {
          filename: file.filename as string,
          originalname: file.originalname as string,
          mimetype: file.mimetype as string,
          size: file.size as number,
          path: file.filename as string, // Use filename instead of full path
          mediaType: getMediaType(file.mimetype as string),
        };

        const result = await this.uploadService.saveFileInfo(fileInfo);
        const baseUrl =  'http://localhost:3000';
        
        uploadResults.push({
          fileId: result.id,
          filename: result.filename,
          originalname: result.originalname,
          mediaType: result.mediaType,
          url: `${baseUrl}/uploads/${result.filename as string}`,
          size: Number(result.size), // Convert BigInt to Number
        });
      }

      res.status(200).json({
        success: true,
        message: `Upload thành công ${uploadResults.length} files`,
        data: uploadResults,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error instanceof Error ? error.message : 'Lỗi khi upload files',
      });
    }
  };

  /**
   * @swagger
   * /api/upload/{filename}:
   *   get:
   *     tags: [Upload]
   *     summary: Lấy thông tin file
   *     parameters:
   *       - in: path
   *         name: filename
   *         required: true
   *         schema:
   *           type: string
   *         description: Tên file
   */
  public getFileInfo = async (
    req: Request,
    res: Response
  ): Promise<void> => {
    try {
      const { filename } = req.params;
      const fileInfo = await this.uploadService.getFileInfo(filename);

      if (!fileInfo) {
        res.status(404).json({
          success: false,
          message: 'Không tìm thấy file',
        });
        return;
      }

      const baseUrl = 'http://localhost:3000';
      
      res.status(200).json({
        success: true,
        data: {
          fileId: fileInfo.id,
          filename: fileInfo.filename,
          originalname: fileInfo.originalname,
          mediaType: fileInfo.mediaType,
          url: `${baseUrl}/uploads/${fileInfo.filename as string}`,
          size: Number(fileInfo.size), // Convert BigInt to Number
          createdAt: fileInfo.createdAt,
        },
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error instanceof Error ? error.message : 'Lỗi khi lấy thông tin file',
      });
    }
  };

  /**
   * @swagger
   * /api/upload/{filename}:
   *   delete:
   *     tags: [Upload]
   *     summary: Xóa file
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: filename
   *         required: true
   *         schema:
   *           type: string
   *         description: Tên file
   */
  public deleteFile = async (
    req: Request,
    res: Response
  ): Promise<void> => {
    try {
      const { filename } = req.params;
      await this.uploadService.deleteFile(filename);

      res.status(200).json({
        success: true,
        message: 'Xóa file thành công',
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error instanceof Error ? error.message : 'Lỗi khi xóa file',
      });
    }
  };
}
