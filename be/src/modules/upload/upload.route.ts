/* eslint-disable prettier/prettier */
import { Router } from 'express';
import { authenticateToken } from '../../middlewares/auth.middleware';
import { upload, handleUploadError } from '../../middlewares/upload.middleware';
import { UploadController } from './upload.controller';

const router = Router();
const uploadController = new UploadController();

// Upload routes (cần authentication)
router.use(authenticateToken);

// Upload single file
router.post('/single', upload.single('file'), handleUploadError, uploadController.uploadSingle);

// Upload multiple files
router.post('/multiple', upload.array('files', 5), handleUploadError, uploadController.uploadMultiple);

// Get file info
router.get('/:filename', uploadController.getFileInfo);

// Delete file
router.delete('/:filename', uploadController.deleteFile);

export default router;
