import { apiRequest } from './api';

export interface ApiStorageFolder {
  id: string;
  name: string;
  space: string;
  owner_id?: string | null;
  parent_id?: string | null;
  created_at: string;
}

export interface ApiStorageFile {
  id: string;
  original_name: string;
  space: string;
  owner_id?: string | null;
  folder_id?: string | null;
  mime_type: string;
  extension: string;
  file_size: number;
  created_at: string;
}

export interface StorageContent {
  current_folder_id: string | null;
  folders: ApiStorageFolder[];
  files: ApiStorageFile[];
}

export const storageService = {
  getContent(parentId: string | null = null, space = 'SHARED', ownerId?: string, signal?: AbortSignal) {
    const params = new URLSearchParams({ space });
    if (parentId) params.set('parent_id', parentId);
    if (ownerId) params.set('owner_id', ownerId);
    return apiRequest<StorageContent>(`/storage/content?${params}`, { signal });
  },

  createFolder(name: string, parentId: string | null = null, space = 'SHARED', ownerId?: string) {
    return apiRequest<ApiStorageFolder>('/storage/folders', {
      method: 'POST',
      body: JSON.stringify({ name, parent_id: parentId, space, owner_id: ownerId }),
    });
  },

  uploadFile(file: File, folderId: string | null = null, space = 'SHARED', ownerId?: string) {
    const body = new FormData();
    body.append('file', file);
    if (folderId) body.append('folder_id', folderId);
    body.append('space', space);
    if (ownerId) body.append('owner_id', ownerId);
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
