import { apiRequest } from './api';
import { UserDto } from './cadetAuthService';
import { CreateUserPayload, ManagedUser } from '../types/admin';

function fromUser(user: UserDto): ManagedUser {
  return {
    id: user.id, login: user.login, fullName: user.full_name, role: user.role,
    unitOrDepartment: user.unit_or_department, createdAt: user.created_at, status: user.status,
    studyGroup: user.study_group, platoon: user.platoon,
  };
}

export const userStorageService = {
  async getUsers(signal?: AbortSignal) {
    return (await apiRequest<UserDto[]>('/users', { signal })).map(fromUser);
  },
  async createUser(payload: CreateUserPayload) {
    return fromUser(await apiRequest<UserDto>('/users', {
      method: 'POST',
      body: JSON.stringify({
        login: payload.login, full_name: payload.fullName, role: payload.role,
        unit_or_department: payload.unitOrDepartment, password: payload.password,
        study_group: payload.studyGroup, platoon: payload.platoon,
      }),
    }));
  },
  async updateAssignment(id: string, studyGroup: string, platoon: string) {
    return fromUser(await apiRequest<UserDto>(`/users/${encodeURIComponent(id)}/assignment`, {
      method: 'PATCH', body: JSON.stringify({ study_group: studyGroup, platoon }),
    }));
  },
  suspendUser(id: string) {
    return apiRequest<void>(`/users/${encodeURIComponent(id)}`, { method: 'DELETE' });
  },
};
