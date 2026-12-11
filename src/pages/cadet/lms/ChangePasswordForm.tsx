import { FormEvent, useState } from 'react';
import { errorMessage } from '../../../services/api';
import { cadetAuthService } from '../../../services/cadetAuthService';

export function ChangePasswordForm() {
  const [pending, setPending] = useState(false);
  const [issue, setIssue] = useState('');
  const [saved, setSaved] = useState(false);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending) return;
    const form = event.currentTarget;
    const values = new FormData(form);
    setPending(true);
    setIssue('');
    setSaved(false);
    try {
      await cadetAuthService.changePassword(String(values.get('current') ?? ''), String(values.get('next') ?? ''));
      form.reset();
      setSaved(true);
    } catch (error) {
      setIssue(errorMessage(error));
    } finally {
      setPending(false);
    }
  };
  const input = 'mt-1 w-full rounded-md border border-surface-border px-3 py-2 text-sm';
  return (
    <section className="space-y-3 rounded-xl border border-surface-border bg-white p-4 shadow-sm sm:p-6">
      <h2 className="text-base font-bold text-navy-deep">Безопасность учётной записи</h2>
      <form onSubmit={submit} className="space-y-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-sm">Текущий пароль<input name="current" type="password" autoComplete="current-password" maxLength={128} required className={input} /></label>
          <label className="block text-sm">Новый пароль<input name="next" type="password" autoComplete="new-password" minLength={8} maxLength={128} required className={input} /></label>
        </div>
        {issue && <p role="alert" className="text-sm text-military-red">{issue}</p>}
        {saved && <p role="status" className="text-sm text-emerald-700">Пароль обновлён.</p>}
        <button type="submit" disabled={pending} className="min-h-11 rounded-md border border-surface-border px-4 text-sm font-semibold text-military-blue disabled:opacity-60">{pending ? 'Обновляем…' : 'Сменить пароль'}</button>
      </form>
    </section>
  );
}
