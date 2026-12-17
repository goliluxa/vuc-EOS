import { useState } from 'react';
import { Search, UserPlus } from 'lucide-react';
import { ManagedUser, roleLabels, UserRole } from '../../../types/admin';
import { errorMessage } from '../../../services/api';

interface UsersTableProps {
  users: ManagedUser[];
  onOpenCreateModal: () => void;
  onSuspendUser: (id: string) => Promise<void>;
  onSaveAssignment: (id: string, group: string, platoon: string) => Promise<void>;
}

export function UsersTable({ users, onOpenCreateModal, onSuspendUser, onSaveAssignment }: UsersTableProps) {
  const [query, setQuery] = useState('');
  const [role, setRole] = useState('all');
  const [assignment, setAssignment] = useState<{ id: string; login: string; group: string; platoon: string } | null>(null);
  const [pending, setPending] = useState(false);
  const [issue, setIssue] = useState('');
  const search = query.trim().toLocaleLowerCase('ru');
  const filtered = users.filter((user) =>
    (role === 'all' || user.role === role) &&
    `${user.fullName} ${user.login}`.toLocaleLowerCase('ru').includes(search),
  );

  const run = async (action: () => Promise<void>) => {
    if (pending) return;
    setIssue('');
    setPending(true);
    try { await action(); } catch (error) { setIssue(errorMessage(error)); } finally { setPending(false); }
  };

  return (
    <section className="rounded-lg border border-surface-border bg-white">
      <div className="flex flex-wrap items-center gap-2 p-4 border-b border-surface-border">
        <h2 className="mr-auto text-base font-bold text-navy-deep">Пользователи</h2>
        <button type="button" onClick={onOpenCreateModal} className="inline-flex items-center gap-2 rounded-md bg-military-red px-3 py-2 text-sm font-semibold text-white">
          <UserPlus className="h-4 w-4" aria-hidden="true" /> Создать пользователя
        </button>
        <label className="flex w-full items-center gap-2 sm:w-auto">
          <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
          <input aria-label="Поиск пользователей" placeholder="ФИО или логин" value={query} onChange={(event) => setQuery(event.target.value)} className="min-w-0 flex-1 rounded-md border border-surface-border px-3 py-2 text-sm" />
        </label>
        <select aria-label="Роль" value={role} onChange={(event) => setRole(event.target.value)} className="rounded-md border border-surface-border px-3 py-2 text-sm">
          <option value="all">Все роли</option>
          {(Object.keys(roleLabels) as UserRole[]).map((value) => <option key={value} value={value}>{roleLabels[value]}</option>)}
        </select>
      </div>
      {issue && <p role="alert" className="px-4 py-2 text-sm text-military-red">{issue}</p>}
      {assignment && (
        <form key={assignment.id} className="flex flex-wrap items-end gap-3 border-b border-surface-border p-4" onSubmit={(event) => {
          event.preventDefault();
          void run(async () => { await onSaveAssignment(assignment.id, assignment.group, assignment.platoon); setAssignment(null); });
        }}>
          <h3 className="w-full text-sm font-bold text-navy-deep [overflow-wrap:anywhere]">Назначения курсанта {assignment.login}</h3>
          <label className="grid w-full gap-1 text-sm sm:w-auto">Учебная группа
            <input autoFocus disabled={pending} maxLength={128} value={assignment.group} onChange={(event) => setAssignment({ ...assignment, group: event.target.value })} className="min-w-0 scroll-mt-32 rounded-md border border-surface-border px-2 py-1.5" />
          </label>
          <label className="grid w-full gap-1 text-sm sm:w-auto">Учебный взвод
            <input disabled={pending} maxLength={128} value={assignment.platoon} onChange={(event) => setAssignment({ ...assignment, platoon: event.target.value })} className="min-w-0 rounded-md border border-surface-border px-2 py-1.5" />
          </label>
          <button type="submit" disabled={pending} className="rounded-md bg-military-blue px-3 py-2 text-sm text-white">Сохранить</button>
          <button type="button" disabled={pending} onClick={() => setAssignment(null)} className="px-2 py-2 text-sm underline">Отмена</button>
        </form>
      )}
      <div className="overflow-x-auto" role="region" aria-label="Список пользователей" tabIndex={0}>
        <table className="w-full text-left text-sm max-md:block md:max-xl:[&_th]:px-2 md:max-xl:[&_td]:px-2">
          <thead className="bg-slate-50 text-content-secondary max-md:sr-only">
            <tr>{['ФИО', 'Логин', 'Роль', 'Группа / взвод', 'Действия'].map((title) => <th key={title} scope="col" className="px-4 py-3">{title}</th>)}</tr>
          </thead>
          <tbody className="max-md:block">
            {filtered.map((user) => (
              <tr key={user.id} className="border-t border-surface-border max-md:grid max-md:gap-1 max-md:px-4 max-md:py-3">
                <th scope="row" className="text-navy-deep [overflow-wrap:anywhere] md:px-4 md:py-3">{user.fullName}</th>
                <td className="max-w-full break-words md:max-w-44 md:px-4 md:py-3"><span className="text-content-secondary md:hidden">Логин · </span>{user.login}</td>
                <td className="whitespace-nowrap text-content-secondary md:px-4 md:py-3">{roleLabels[user.role]}</td>
                <td className={user.role === 'cadet' ? '[overflow-wrap:anywhere] md:px-4 md:py-3' : 'hidden md:table-cell md:px-4 md:py-3'}>
                  <span className="text-content-secondary md:hidden">Группа / взвод · </span>
                  {user.role === 'cadet' ? `${user.studyGroup || '—'} / ${user.platoon || '—'}` : '—'}
                </td>
                <td className="empty:hidden md:empty:table-cell md:px-4 md:py-3">
                  {user.role === 'cadet' && (
                    <button
                      type="button"
                      disabled={pending}
                      onClick={() => setAssignment({ id: user.id, login: user.login, group: user.studyGroup ?? '', platoon: user.platoon ?? '' })}
                      className="mr-3 text-military-blue underline max-md:min-h-11"
                    >Назначить</button>
                  )}
                  {user.status === 'suspended' ? 'Заблокирован' : user.role !== 'admin' && (
                    <button type="button" disabled={pending} onClick={() => {
                      if (window.confirm(`Заблокировать доступ для «${user.login}»?`)) void run(() => onSuspendUser(user.id));
                    }} className="text-military-red underline max-md:min-h-11">Заблокировать</button>
                  )}
                </td>
              </tr>
            ))}
            {!filtered.length && <tr><td colSpan={5} className="px-4 py-8 text-center text-content-secondary">Пользователи не найдены</td></tr>}
          </tbody>
        </table>
      </div>
    </section>
  );
}
