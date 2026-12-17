import React from 'react';
import { ChangePasswordForm } from './ChangePasswordForm';
import { BookMarked, User } from 'lucide-react';
import { CadetSessionUser } from '../../../types/cadet';
import { roleLabels } from '../../../types/admin';

interface TeacherProfileSectionProps {
  user: CadetSessionUser | null;
  onNavigateToCourses: () => void;
}

export const TeacherProfileSection: React.FC<TeacherProfileSectionProps> = ({
  user,
  onNavigateToCourses,
}) => {
  if (!user) return null;

  return (
    <div className="max-w-3xl space-y-4 pb-8">
      <section className="rounded-xl border border-surface-border bg-white p-4 shadow-xs sm:p-6">
        <div className="flex items-center gap-3">
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-emerald-50 text-emerald-700">
            <User className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h2 className="text-lg font-bold text-navy-deep [overflow-wrap:anywhere]">{user.fullName}</h2>
            <p className="text-sm text-content-secondary">{roleLabels[user.role]}</p>
          </div>
        </div>
        <dl className="my-4 grid gap-3 rounded-lg bg-slate-50 p-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-content-secondary">Логин</dt>
            <dd className="font-semibold text-navy-deep [overflow-wrap:anywhere]">{user.login}</dd>
          </div>
          <div>
            <dt className="text-content-secondary">Подразделение</dt>
            <dd className="font-semibold text-navy-deep [overflow-wrap:anywhere]">{user.unitOrDepartment || 'Не указано'}</dd>
          </div>
        </dl>
        <button type="button" onClick={onNavigateToCourses} className="inline-flex min-h-11 items-center gap-2 rounded-md border border-surface-border px-3 text-sm font-semibold text-military-blue hover:bg-blue-50">
          <BookMarked className="h-4 w-4" aria-hidden="true" /> Перейти к курсам
        </button>
      </section>

      <ChangePasswordForm />
    </div>
  );
};
