export const roleLabels = { cadet: 'Курсант', teacher: 'Преподаватель', admin: 'Администратор' } as const;
export type UserRole = keyof typeof roleLabels;

export interface ManagedUser {
  id: string;
  login: string;
  fullName: string;
  role: UserRole;
  unitOrDepartment: string;
  createdAt: string | null;
  status: 'active' | 'suspended';
  studyGroup: string | null;
  platoon: string | null;
}

export type CreateUserPayload = Omit<ManagedUser, 'id' | 'createdAt' | 'status'> & { password: string };

export interface SiteSettings {
  customLogoUrl: string | null;
  customOrgNameUpper: string;
  customOrgNameLower: string;
}
