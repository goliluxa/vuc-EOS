import type { ZachetkaRecord } from '../types/cadet';
import { apiRequest } from './api';

export const gradeService = {
  getRecords(signal?: AbortSignal): Promise<ZachetkaRecord[]> {
    return apiRequest<ZachetkaRecord[]>('/grades/me', { signal });
  },
};
