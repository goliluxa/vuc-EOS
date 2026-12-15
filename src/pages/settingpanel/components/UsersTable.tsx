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

function formatAssignment(user: ManagedUser) {
  return [user.studyGroup, user.platoon].filter(Boolean).join(' / ');
}

export function UsersTable({ users, onOpenCreateModal, onSuspendUser, onSaveAssignment }: UsersTableProps) {
  const [query, setQuery] = useState('');
  const [role, setRole] = useState('all');
  const [assignment, setAssignment] = useState<{ id: string; group: string; platoon: string } | null>(null);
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

  const renderActions = (user: ManagedUser) => (
    <div className="flex flex-wrap items-center gap-x-3">
      {user.role === 'cadet' && (
        <button type="button" disabled={pending} onClick={() => setAssignment({ id: user.id, group: user.studyGroup ?? '', platoon: user.platoon ?? '' })} className="min-h-11 text-navy-brand underline">
          Назначить
        </button>
      )}
      {user.status === 'suspended' ? 'Заблокирован' : user.role !== 'admin' && (
        <button type="button" disabled={pending} onClick={() => {
          if (window.confirm(`Заблокировать доступ для «${user.login}»?`)) void run(() => onSuspendUser(user.id));
        }} className="min-h-11 text-military-red underline">
          Заблокировать
        </button>
      )}
    </div>
  );

  return (
    <section className="rounded-lg border border-surface-border bg-white">
      <div className="flex flex-wrap items-center gap-2 p-4 border-b border-surface-border">
        <h2 className="mr-auto text-base font-bold text-navy-deep">Пользователи</h2>
        <button type="button" onClick={onOpenCreateModal} className="portal-button portal-primary">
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
        <form className="flex flex-wrap items-end gap-3 border-b border-surface-border p-4" onSubmit={(event) => {
          event.preventDefault();
          void run(async () => { await onSaveAssignment(assignment.id, assignment.group, assignment.platoon); setAssignment(null); });
        }}>
          <label className="grid gap-1 text-sm">Учебная группа
            <input maxLength={128} value={assignment.group} onChange={(event) => setAssignment({ ...assignment, group: event.target.value })} className="rounded-md border border-surface-border px-2 py-1.5" />
          </label>
          <label className="grid gap-1 text-sm">Учебный взвод
            <input maxLength={128} value={assignment.platoon} onChange={(event) => setAssignment({ ...assignment, platoon: event.target.value })} className="rounded-md border border-surface-border px-2 py-1.5" />
          </label>
          <button type="submit" disabled={pending} className="rounded-md bg-military-blue px-3 py-2 text-sm text-white">Сохранить</button>
          <button type="button" disabled={pending} onClick={() => setAssignment(null)} className="px-2 py-2 text-sm underline">Отмена</button>
        </form>
      )}
      <ul className="divide-y divide-surface-border text-sm lg:hidden" aria-label="Список пользователей">
        {filtered.map((user) => (
          <li key={user.id} className="px-4 py-3">
            <p className="break-words font-bold text-navy-deep">{user.fullName}</p>
            <p className="mt-1 break-words text-content-secondary">{roleLabels[user.role]} · {user.login}</p>
            {formatAssignment(user) && (
              <p className="mt-1 break-words">Группа / взвод · {formatAssignment(user)}</p>
            )}
            {renderActions(user)}
          </li>
        ))}
        {!filtered.length && <li className="px-4 py-8 text-center text-content-secondary">Пользователи не найдены</li>}
      </ul>
      <div className="hidden overflow-x-auto lg:block" role="region" aria-label="Список пользователей" tabIndex={0}>
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-content-secondary">
            <tr>{['ФИО', 'Логин', 'Роль', 'Группа / взвод', 'Действия'].map((title) => <th key={title} scope="col" className="px-4 py-3">{title}</th>)}</tr>
          </thead>
          <tbody>
            {filtered.map((user) => (
              <tr key={user.id} className="border-t border-surface-border">
                <th scope="row" className="px-4 py-3 text-navy-deep">{user.fullName}</th>
                <td className="px-4 py-3">{user.login}</td>
                <td className="px-4 py-3">{roleLabels[user.role]}</td>
                <td className="px-4 py-3">{formatAssignment(user) || '—'}</td>
                <td className="px-4 py-1">{renderActions(user)}</td>
              </tr>
            ))}
            {!filtered.length && <tr><td colSpan={5} className="px-4 py-8 text-center text-content-secondary">Пользователи не найдены</td></tr>}
          </tbody>
        </table>
      </div>
    </section>
  );
}
