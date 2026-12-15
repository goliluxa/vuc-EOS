import { FormEvent, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookOpen, Search } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { errorMessage } from '../../services/api';
import { LibraryBookCard, LibraryCategory, LibraryResults, libraryService } from '../../services/libraryService';
import { LibraryBookEditor } from './LibraryBookEditor';

const field = 'min-h-11 w-full rounded-lg border border-surface-border bg-white px-3 py-2 text-sm text-content-primary';
const button = 'inline-flex min-h-11 items-center gap-2 rounded-lg border border-surface-border bg-white px-3 text-sm font-semibold text-military-blue hover:bg-blue-50';

export function LibraryPage() {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const [categories, setCategories] = useState<LibraryCategory[]>([]);
  const [categoryIssue, setCategoryIssue] = useState('');
  const [attempt, setAttempt] = useState(0);
  const bookId = params.get('book');
  const sourceParam = params.get('from');
  const source = sourceParam === 'guest' || sourceParam === 'guest-schedule' || sourceParam === 'home' ? sourceParam : '';
  const guest = source === 'guest' || source === 'guest-schedule';
  const returnTo = guest ? `/cadet/guest${source === 'guest-schedule' ? '?section=schedule' : ''}` : user && source !== 'home' ? '/portal' : '/';
  const back = new URLSearchParams(params);
  back.delete('book');

  useEffect(() => {
    const controller = new AbortController();
    libraryService.categories(controller.signal).then(setCategories).catch((error: unknown) => {
      if (!controller.signal.aborted) setCategoryIssue(errorMessage(error));
    });
    return () => controller.abort();
  }, [attempt]);

  return (
    <main className="min-h-screen bg-surface-bg">
      <div className="mx-auto max-w-5xl space-y-4 px-4 py-6 sm:px-6 sm:py-9">
        <Link to={bookId ? `/library?${back}` : returnTo} className={button}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {bookId ? 'К каталогу' : guest ? 'К гостевому кабинету' : returnTo === '/portal' ? 'В кабинет' : 'На главную'}
        </Link>
        <h1 className="text-2xl font-bold text-navy-deep sm:text-3xl">Электронная библиотека</h1>
        {categoryIssue && <p role="alert" className="text-sm text-military-red">Категории временно недоступны. <button type="button" className="underline" onClick={() => { setCategoryIssue(''); setAttempt(value => value + 1); }}>Повторить</button></p>}
        {bookId ? (
          <LibraryBookDetails key={bookId} id={Number(bookId)} canEdit={user?.role === 'admin'} categories={categories} />
        ) : (
          <LibraryCatalog key={params.toString()} q={params.get('q') ?? ''} category={params.get('category') ?? ''}
            page={params.get('page') ?? '1'} source={source} categories={categories} onFilter={setParams} />
        )}
      </div>
    </main>
  );
}

function LibraryCatalog({ q, category, page, source, categories, onFilter }: {
  q: string; category: string; page: string; source: string; categories: LibraryCategory[]; onFilter: (params: URLSearchParams) => void;
}) {
  const [result, setResult] = useState<LibraryResults | null>(null);
  const [issue, setIssue] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [draftCategory, setDraftCategory] = useState(category);
  const nextParams = (next: number, query = q, filter = category) => {
    const result = new URLSearchParams({ q: query, category: filter, page: String(next) });
    if (source) result.set('from', source);
    return result;
  };

  useEffect(() => {
    const controller = new AbortController();
    libraryService.list({ q, category, page }, controller.signal).then(setResult).catch((error: unknown) => {
      if (!controller.signal.aborted) setIssue(errorMessage(error));
    });
    return () => controller.abort();
  }, [q, category, page, attempt]);

  const search = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    onFilter(nextParams(1, String(form.get('q') ?? '').trim(), draftCategory));
  };
  const pagination = result?.pagination;

  return (
    <section className="space-y-4" aria-label="Каталог изданий">
      <form onSubmit={search} className="grid items-end gap-3 rounded-xl border border-surface-border bg-white p-3 sm:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_auto] sm:p-4">
        <label className="grid gap-1 text-sm font-medium">Поиск по названию, автору или шифру<input name="q" type="search" defaultValue={q} maxLength={180} className={field} /></label>
        <label className="grid gap-1 text-sm font-medium">Категория<select name="category" value={draftCategory} onChange={(event) => setDraftCategory(event.target.value)} className={field}>
          <option value="">Все категории</option>
          {categories.map(item => <option value={item.id} key={item.id}>{item.name}</option>)}
        </select></label>
        <button type="submit" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-military-blue px-4 text-sm font-semibold text-white"><Search className="h-4 w-4" aria-hidden="true" /> Найти</button>
      </form>
      {issue && <p role="alert" className="rounded-lg bg-white p-4 text-sm text-military-red">{issue} <button type="button" className="underline" onClick={() => { setIssue(''); setAttempt(value => value + 1); }}>Повторить</button></p>}
      {!issue && !result && <p role="status" className="text-sm text-content-secondary">Загружаем каталог…</p>}
      {result?.books.length === 0 && <p className="rounded-lg border border-surface-border bg-white p-4 text-sm text-content-secondary">Издания не найдены.</p>}
      {result && result.books.length > 0 && <ul className="grid gap-2.5 sm:grid-cols-2">
        {result.books.map(book => {
          const target = nextParams(pagination?.page ?? 1);
          target.set('book', String(book.id));
          return (
            <li key={book.id} className="min-w-0">
              <Link to={`/library?${target}`} className="flex h-full min-h-16 items-start gap-3 rounded-xl border border-surface-border bg-white p-3 hover:border-military-blue/40 hover:bg-blue-50">
                <BookOpen className="mt-0.5 h-5 w-5 shrink-0 text-military-blue" aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <span className="block break-words text-sm font-semibold text-navy-deep">{book.title}</span>
                  <span className="mt-1 block break-words text-sm text-content-secondary">{[book.code, book.author, book.year].filter(Boolean).join(' · ')}</span>
                </div>
                <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-military-blue" aria-hidden="true" />
              </Link>
            </li>
          );
        })}
      </ul>}
      {pagination && pagination.totalPages > 1 && <nav aria-label="Страницы каталога" className="flex flex-wrap items-center gap-2">
        {pagination.page > 1 && <Link className={button} to={`/library?${nextParams(pagination.page - 1)}`}>Назад</Link>}
        <span className="px-1 text-sm text-content-secondary">{pagination.page} из {pagination.totalPages} · {pagination.total} изданий</span>
        {pagination.page < pagination.totalPages && <Link className={button} to={`/library?${nextParams(pagination.page + 1)}`}>Дальше</Link>}
      </nav>}
    </section>
  );
}

function LibraryBookDetails({ id, canEdit, categories }: { id: number; canEdit: boolean; categories: LibraryCategory[] }) {
  const [book, setBook] = useState<LibraryBookCard | null>(null);
  const [issue, setIssue] = useState('');
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!Number.isSafeInteger(id) || id < 1) { setIssue('Издание не найдено.'); return; }
    const controller = new AbortController();
    libraryService.book(id, controller.signal).then(setBook).catch((error: unknown) => {
      if (!controller.signal.aborted) setIssue(errorMessage(error));
    });
    return () => controller.abort();
  }, [id, attempt]);

  if (issue) return <p role="alert" className="text-sm text-military-red">{issue} <button type="button" className="underline" onClick={() => { setIssue(''); setAttempt(value => value + 1); }}>Повторить</button></p>;
  if (!book) return <p role="status" className="text-sm text-content-secondary">Загружаем карточку…</p>;

  return (
    <article className="space-y-4 rounded-xl border border-surface-border bg-white p-4 sm:p-6">
      <div>
        <h2 className="break-words text-xl font-bold text-navy-deep">{book.title}</h2>
        <p className="mt-1 break-words text-sm text-content-secondary">{[book.code, book.author, book.year, book.category_name].filter(Boolean).join(' · ')}</p>
      </div>
      {book.description && <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-content-secondary">{book.description}</p>}
      <a className={button} href={book.open_url}>Открыть файл <ArrowRight className="h-4 w-4" aria-hidden="true" /></a>
      {canEdit && <LibraryBookEditor book={book} categories={categories} onSave={setBook} />}
    </article>
  );
}
