import { FormEvent, useEffect, useState } from 'react';
import { ApiError, errorMessage } from '../../services/api';
import { LibraryBookCard, LibraryCategory, libraryService } from '../../services/libraryService';

const field = 'min-h-11 w-full rounded-lg border border-surface-border px-3 py-2 text-sm text-content-primary';
const action = 'min-h-11 rounded-lg bg-military-blue px-4 text-sm font-semibold text-white disabled:opacity-60';

export function LibraryBookEditor({ book, categories, onSave }: {
  book: LibraryBookCard; categories: LibraryCategory[]; onSave: (book: LibraryBookCard) => void;
}) {
  const [connected, setConnected] = useState<boolean | null>(null);
  const [editing, setEditing] = useState(false);
  const [pending, setPending] = useState(false);
  const [issue, setIssue] = useState('');
  const [notice, setNotice] = useState('');
  useEffect(() => {
    const controller = new AbortController();
    libraryService.session(controller.signal).then(() => setConnected(true)).catch((error: unknown) => {
      if (controller.signal.aborted) return;
      setConnected(false);
      if (!(error instanceof ApiError && error.status === 401)) setIssue(errorMessage(error));
    });
    return () => controller.abort();
  }, []);

  const run = async (operation: () => Promise<void>) => {
    if (pending) return;
    setPending(true);
    setIssue('');
    setNotice('');
    try { await operation(); } catch (error) { setIssue(errorMessage(error)); } finally { setPending(false); }
  };
  const connect = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    void run(async () => {
      await libraryService.connect(String(values.get('login') ?? ''), String(values.get('password') ?? ''));
      form.reset();
      setConnected(true);
      setEditing(true);
    });
  };
  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!connected) return;
    const form = new FormData(event.currentTarget);
    const get = (name: string) => String(form.get(name) ?? '').trim();
    void run(async () => {
      try {
        const saved = await libraryService.updateBook(book.id, {
          title: get('title'), author: get('author'), code: get('code'), description: get('description'),
          year: Number(get('year')) || null, category_id: Number(get('category')) || null,
        });
        onSave(saved);
        setEditing(false);
        setNotice('Карточка обновлена в библиотеке.');
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) setConnected(false);
        throw error;
      }
    });
  };

  return (
    <section className="space-y-3 rounded-xl border border-surface-border bg-slate-50 p-4" aria-label="Управление карточкой">
      {connected === null && <p role="status" className="text-sm text-content-secondary">Проверяем права библиотеки…</p>}
      {connected === false && <form onSubmit={connect} className="space-y-3">
        <p className="text-sm text-content-secondary">Для изменения карточки войдите как администратор библиотеки.</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1 text-sm font-medium">Логин библиотеки<input name="login" autoComplete="username" required maxLength={128} className={field} /></label>
          <label className="grid gap-1 text-sm font-medium">Пароль библиотеки<input name="password" autoComplete="current-password" type="password" required maxLength={256} className={field} /></label>
        </div>
        <button type="submit" className={action} disabled={pending}>{pending ? 'Входим…' : 'Войти в библиотеку'}</button>
      </form>}
      {connected && !editing && <div className="flex flex-wrap gap-2">
        <button type="button" className={action} onClick={() => setEditing(true)} disabled={pending}>Изменить карточку</button>
        <button type="button" className="min-h-11 px-3 text-sm text-military-blue" disabled={pending} onClick={() => void run(async () => { await libraryService.disconnect(); setConnected(false); })}>Выйти из библиотеки</button>
      </div>}
      {editing && <form onSubmit={save} className="space-y-3">
        <fieldset disabled={pending || !connected} className="grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1 text-sm font-medium sm:col-span-2">Название<input name="title" defaultValue={book.title} maxLength={255} required className={field} /></label>
          <label className="grid gap-1 text-sm font-medium">Автор<input name="author" defaultValue={book.author ?? ''} maxLength={255} className={field} /></label>
          <label className="grid gap-1 text-sm font-medium">Категория<select name="category" defaultValue={book.category_id ?? ''} className={field}>
            <option value="">Оставить текущую</option>
            {categories.map(category => <option value={category.id} key={category.id}>{category.name}</option>)}
          </select></label>
          <label className="grid gap-1 text-sm font-medium">Шифр<input name="code" defaultValue={book.code ?? ''} maxLength={128} className={field} /></label>
          <label className="grid gap-1 text-sm font-medium">Год издания<input name="year" type="number" min={1} max={9999} defaultValue={book.year ?? ''} className={field} /></label>
          <div className="grid gap-1 text-sm font-medium sm:col-span-2">
            <label htmlFor="book-description">Описание</label>
            <textarea id="book-description" name="description" rows={4} maxLength={16000} defaultValue={book.description ?? ''} className={field} />
          </div>
        </fieldset>
        <button type="submit" className={action} disabled={pending || !connected}>{pending ? 'Сохраняем…' : 'Сохранить карточку'}</button>
        <button type="button" className="min-h-11 px-3 text-sm text-military-blue" onClick={() => setEditing(false)} disabled={pending}>Закрыть</button>
      </form>}
      {issue && <p role="alert" className="text-sm text-military-red">{issue}</p>}
      {notice && <p role="status" className="text-sm text-emerald-700">{notice}</p>}
    </section>
  );
}
