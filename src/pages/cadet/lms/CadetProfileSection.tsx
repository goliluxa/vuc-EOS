import { FormEvent, useState } from 'react';
import { User } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { errorMessage } from '../../../services/api';
import { CadetSessionUser } from '../../../types/cadet';
import { ChangePasswordForm } from './ChangePasswordForm';

const input = 'mt-1 w-full rounded-md border border-surface-border px-3 py-2 text-sm text-content-primary';

export function CadetProfileSection({ user }: { user: CadetSessionUser | null }) {
  const { updateProfile } = useAuth();
  const [pending, setPending] = useState(false);
  const [issue, setIssue] = useState('');
  const [saved, setSaved] = useState(false);
  if (!user) return null;

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending) return;
    const values = new FormData(event.currentTarget);
    setPending(true);
    setIssue('');
    setSaved(false);
    try {
      await updateProfile({
        fullName: String(values.get('fullName') ?? ''),
        phone: String(values.get('phone') ?? ''),
        email: String(values.get('email') ?? ''),
      });
      setSaved(true);
    } catch (error) {
      setIssue(errorMessage(error));
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-4 pb-8">
      <section aria-labelledby="personal-title" className="rounded-xl border border-surface-border bg-white p-4 shadow-sm sm:p-6">
        <h2 id="personal-title" className="flex items-center gap-2 text-lg font-bold text-navy-deep"><User className="h-5 w-5 text-military-blue" aria-hidden="true" /> Личные данные</h2>
        <dl className="my-4 grid grid-cols-2 gap-3 rounded-lg bg-slate-50 p-3 text-sm">
          <div className="min-w-0"><dt className="text-content-secondary">Учебная группа</dt><dd className="break-words font-semibold text-navy-deep">{user.studyGroup || 'Не назначена'}</dd></div>
          <div className="min-w-0"><dt className="text-content-secondary">Учебный взвод</dt><dd className="break-words font-semibold text-navy-deep">{user.platoon || 'Не назначен'}</dd></div>
        </dl>
        <form onSubmit={save} onChange={() => setSaved(false)} className="space-y-3">
          <label className="block text-sm font-medium">ФИО
            <input name="fullName" autoComplete="name" required minLength={3} maxLength={255} defaultValue={user.fullName} className={input} />
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-sm font-medium">Номер телефона
              <input name="phone" type="tel" autoComplete="tel" maxLength={32} defaultValue={user.phone ?? ''} className={input} />
            </label>
            <label className="block text-sm font-medium">Электронная почта
              <input name="email" type="email" autoComplete="email" maxLength={254} defaultValue={user.email ?? ''} className={input} />
            </label>
          </div>
          {issue && <p role="alert" className="text-sm text-military-red">{issue}</p>}
          {saved && <p role="status" className="text-sm text-emerald-700">Данные сохранены.</p>}
          <button type="submit" disabled={pending} className="min-h-11 rounded-md bg-military-blue px-4 text-sm font-semibold text-white disabled:opacity-60">{pending ? 'Сохраняем…' : 'Сохранить данные'}</button>
        </form>
      </section>
      <ChangePasswordForm />
    </div>
  );
}
