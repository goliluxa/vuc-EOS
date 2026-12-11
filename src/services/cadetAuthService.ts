import { apiRequest } from './api';
import { roleLabels, UserRole } from '../types/admin';
import { CadetSessionUser } from '../types/cadet';

export interface UserDto {
  id: string;
  login: string;
  full_name: string;
  role: UserRole;
  unit_or_department: string;
  study_group: string | null;
  platoon: string | null;
  created_at: string | null;
  status: 'active' | 'suspended';
}

type SessionDto = UserDto & { phone: string | null; email: string | null };
export type ProfileInput = { fullName: string; phone: string; email: string };

function fromSession(user: SessionDto): CadetSessionUser {
  return {
    id: user.id, login: user.login, fullName: user.full_name, role: user.role,
    unitOrDepartment: user.unit_or_department, militaryRank: roleLabels[user.role],
    studyGroup: user.study_group, platoon: user.platoon, phone: user.phone, email: user.email,
  };
}

export const cadetAuthService = {
  async getCurrentUser(signal?: AbortSignal) {
    return fromSession(await apiRequest<SessionDto>('/auth/me', { signal, cache: 'no-store' }));
  },
  async login(login: string, password: string) {
    const response = await apiRequest<{ user: SessionDto }>('/auth/login', {
      method: 'POST', body: JSON.stringify({ login: login.trim(), password }),
    });
    return fromSession(response.user);
  },
  async updateProfile({ fullName, phone, email }: ProfileInput) {
    return fromSession(await apiRequest<SessionDto>('/auth/me', {
      method: 'PATCH', body: JSON.stringify({ full_name: fullName, phone, email }),
    }));
  },
  changePassword(current: string, next: string) {
    return apiRequest<void>('/auth/password', {
      method: 'PATCH', body: JSON.stringify({ current_password: current, new_password: next }),
    });
  },
  logout() {
    return apiRequest<void>('/auth/logout', { method: 'POST' });
  },
};
