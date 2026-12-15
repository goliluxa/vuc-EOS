import { ArrowRight, BookMarked, UserRound } from 'lucide-react';
import { CadetSessionUser } from '../../../types/cadet';
import { roleLabels } from '../../../types/admin';
import { ChangePasswordForm } from './ChangePasswordForm';

export function TeacherProfileSection({ user, onNavigateToCourses }: { user: CadetSessionUser | null; onNavigateToCourses: () => void }) {
  if (!user) return null;

  return (
    <div className="space-y-5">
      <section className="portal-paper space-y-4 p-4 sm:p-6" aria-labelledby="staff-name">
        <div className="flex items-center gap-3">
          <span className="portal-icon"><UserRound size={22} aria-hidden="true" /></span>
          <div className="min-w-0">
            <h2 id="staff-name" className="break-words text-lg font-bold tracking-tight text-navy-deep sm:text-xl">{user.fullName}</h2>
            <p className="text-sm text-content-secondary">{roleLabels[user.role]}</p>
          </div>
        </div>
        <dl className="grid gap-4 rounded-xl border border-surface-border bg-surface-bg p-4 text-sm sm:grid-cols-2">
          <div><dt className="text-content-secondary">Логин</dt><dd className="mt-1 break-all font-semibold text-navy-deep">{user.login}</dd></div>
          {user.unitOrDepartment && <div><dt className="text-content-secondary">Подразделение</dt><dd className="mt-1 break-words font-semibold text-navy-deep">{user.unitOrDepartment}</dd></div>}
        </dl>
        <button type="button" onClick={onNavigateToCourses} className="portal-button portal-secondary"><BookMarked size={17} aria-hidden="true" /> К учебным курсам <ArrowRight size={17} aria-hidden="true" /></button>
      </section>
      <ChangePasswordForm />
    </div>
  );
}
