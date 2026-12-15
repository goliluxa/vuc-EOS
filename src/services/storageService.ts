import { apiRequest } from './api';

export interface ApiStorageFolder {
  id: string;
  name: string;
  created_at: string;
}

export interface ApiStorageFile {
  id: string;
  original_name: string;
  extension: string;
  file_size: number;
  created_at: string;
}

interface StorageContent {
  folders: ApiStorageFolder[];
  files: ApiStorageFile[];
}

export const storageService = {
  getContent(parentId: string | null, signal: AbortSignal) {
    const params = new URLSearchParams({ space: 'SHARED' });
    if (parentId) params.set('parent_id', parentId);
    return apiRequest<StorageContent>(`/storage/content?${params}`, { signal });
  },
  createFolder(name: string, parentId: string | null) {
    return apiRequest<ApiStorageFolder>('/storage/folders', {
      method: 'POST', body: JSON.stringify({ name, parent_id: parentId, space: 'SHARED' }),
    });
  },
  uploadFile(file: File, folderId: string | null) {
    const body = new FormData();
    body.append('file', file);
    body.append('space', 'SHARED');
    if (folderId) body.append('folder_id', folderId);
    return apiRequest<ApiStorageFile>('/storage/upload', { method: 'POST', body });
  },
  getDownloadUrl(fileId: string) {
    return `/api/storage/files/${encodeURIComponent(fileId)}/download`;
  },
  deleteFile(fileId: string) {
    return apiRequest(`/storage/files/${encodeURIComponent(fileId)}`, { method: 'DELETE' });
  },
  deleteFolder(folderId: string) {
    return apiRequest(`/storage/folders/${encodeURIComponent(folderId)}`, { method: 'DELETE' });
  },
};
