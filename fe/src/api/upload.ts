import api from './api';

export interface IUploadResponse {
  success: boolean;
  message: string;
  data: {
    fileId: string;
    filename: string;
    originalname: string;
    mediaType: 'IMAGE' | 'VIDEO' | 'AUDIO';
    url: string;
    size: number;
  };
}

export interface IUploadMultipleResponse {
  success: boolean;
  message: string;
  data: Array<{
    fileId: string;
    filename: string;
    originalname: string;
    mediaType: 'IMAGE' | 'VIDEO' | 'AUDIO';
    url: string;
    size: number;
  }>;
}

// Upload single file
export async function uploadSingleFile(file: File): Promise<IUploadResponse> {
  const formData = new FormData();
  formData.append('file', file);

  const { data } = await api.post('/upload/single', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  return data;
}

// Upload multiple files
export async function uploadMultipleFiles(files: File[]): Promise<IUploadMultipleResponse> {
  const formData = new FormData();
  files.forEach((file) => {
    formData.append('files', file);
  });

  const { data } = await api.post('/upload/multiple', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  return data;
}

// Get file info
export async function getFileInfo(filename: string) {
  const { data } = await api.get(`/upload/${filename}`);
  return data;
}

// Delete file
export async function deleteFile(filename: string) {
  const { data } = await api.delete(`/upload/${filename}`);
  return data;
}
