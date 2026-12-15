import { FormEvent, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, Film, Search } from 'lucide-react';
import { BrandLogo } from '../../components/BrandLogo';
import { useAuth } from '../../context/AuthContext';
import { errorMessage } from '../../services/api';
import { LibraryBook, LibraryBookCard, LibraryCategory, LibraryResults, libraryService } from '../../services/libraryService';
import { LibraryBookEditor } from './LibraryBookEditor';
import './library.css';

const field = 'min-h-11 min-w-0 w-full rounded-lg border border-surface-border bg-white px-3 py-2 text-sm text-content-primary';
const button = 'portal-button portal-secondary';

function fileFormat(book: LibraryBook) {
  const type = book.file_type?.toLowerCase();
  if (type?.includes('pdf')) return 'PDF';
  if (type?.startsWith('video') || type === 'mp4') return 'Видео';
  return '';
}

function BookCover({ book, large = false }: { book: LibraryBook; large?: boolean }) {
  const Icon = fileFormat(book) === 'Видео' ? Film : BookOpen;
  return (
    <div className={`library-cover ${large ? 'h-36 w-28 sm:h-60 sm:w-[11.5rem]' : 'h-[4.25rem] w-[3.1rem]'}`} data-tone={(book.category_id ?? book.id) % 5} aria-hidden="true">
      <Icon size={large ? 42 : 19} strokeWidth={1.4} />
    </div>
  );
}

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
    <div className="min-h-screen bg-surface-bg">
      <header className="site-bar">
        <div className="site-container flex min-h-16 items-center justify-between gap-3">
          <BrandLogo size="sm" />
          <Link to={bookId ? `/library?${back}` : returnTo} className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-navy-brand hover:underline">
            <ArrowLeft size={16} className="shrink-0" aria-hidden="true" />
            {bookId ? 'К каталогу' : guest ? <span>К <span className="hidden sm:inline">гостевому </span>кабинету</span> : returnTo === '/portal' ? 'В кабинет' : 'На главную'}
          </Link>
        </div>
      </header>
      <main className="site-container space-y-4 pb-10 pt-5 sm:pt-8">
        {categoryIssue && <p role="alert" className="text-sm text-military-red">Категории временно недоступны. <button type="button" className="underline" onClick={() => { setCategoryIssue(''); setAttempt(value => value + 1); }}>Повторить</button></p>}
        {bookId ? (
          <LibraryBookDetails key={bookId} id={Number(bookId)} canEdit={user?.role === 'admin'} categories={categories} />
        ) : (
          <LibraryCatalog key={params.toString()} q={params.get('q') ?? ''} category={params.get('category') ?? ''}
            page={params.get('page') ?? '1'} source={source} categories={categories} onFilter={setParams} />
        )}
      </main>
    </div>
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
    <section className="space-y-5" aria-label="Каталог изданий">
      <div className="library-masthead portal-ink px-5 pb-5 pt-7 sm:px-8 sm:pb-7 sm:pt-10 lg:px-11">
        <div className="library-shelf" aria-hidden="true"><span /><span /><span /><span /><span /><span /></div>
        <h1 className="display-serif max-w-[85%] text-[clamp(2rem,6.6vw,4rem)] leading-[.98]">Электронная библиотека</h1>
        <form onSubmit={search} className="relative mt-6 grid max-w-[42rem] items-end gap-2.5 rounded-xl border border-white/10 bg-white p-3 text-navy-deep shadow-subtle sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_auto] sm:p-3.5">
          <label className="grid min-w-0 gap-1 text-xs font-semibold">Поиск по названию, автору или шифру<input name="q" type="search" defaultValue={q} maxLength={180} placeholder="Книги и учебные материалы" className={field} /></label>
          <label className="grid min-w-0 gap-1 text-xs font-semibold">Категория<select name="category" value={draftCategory} onChange={(event) => setDraftCategory(event.target.value)} className={field}>
            <option value="">Все категории</option>
            {categories.map(item => <option value={item.id} key={item.id}>{item.name}</option>)}
          </select></label>
          <button type="submit" className="portal-button portal-primary"><Search size={17} aria-hidden="true" /> Найти</button>
        </form>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-surface-border pb-3">
        <h2 className="text-xl font-bold tracking-tight text-navy-deep">{q || category ? 'Результаты поиска' : 'Каталог изданий'}</h2>
        <div className="flex items-center gap-3">
          {pagination && <span role="status" className="text-sm tabular-nums text-content-secondary">Найдено: {pagination.total}</span>}
          {(q || category) && <Link to={`/library?${nextParams(1, '', '')}`} className="inline-flex min-h-11 items-center text-sm font-semibold text-military-blue hover:underline">Сбросить фильтры</Link>}
        </div>
      </div>
      {issue && <p role="alert" className="rounded-lg bg-white p-4 text-sm text-military-red">{issue} <button type="button" className="underline" onClick={() => { setIssue(''); setAttempt(value => value + 1); }}>Повторить</button></p>}
      {!issue && !result && <p role="status" className="text-sm text-content-secondary">Загружаем каталог…</p>}
      {result?.books.length === 0 && <p className="rounded-lg border border-surface-border bg-white p-4 text-sm text-content-secondary">Издания не найдены.</p>}
      {result && result.books.length > 0 && <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
        {result.books.map(book => {
          const target = nextParams(pagination?.page ?? 1);
          target.set('book', String(book.id));
          const format = fileFormat(book);
          return (
            <li key={book.id} className="min-w-0">
              <Link to={`/library?${target}`} className="group flex h-full min-h-[7.1rem] items-start gap-3 rounded-xl border border-surface-border bg-white p-3.5 transition-all hover:-translate-y-0.5 hover:border-navy-brand/40 hover:shadow-subtle">
                <BookCover book={book} />
                <div className="min-w-0 flex-1">
                  <h3 className="line-clamp-3 break-words text-sm font-bold leading-snug text-navy-deep">{book.title}</h3>
                  {(book.author || book.year) && <p className="mt-1 line-clamp-2 break-words text-xs leading-relaxed text-content-secondary">{[book.author, book.year].filter(Boolean).join(' · ')}</p>}
                  {(format || book.code || book.category_name) && <p className="mt-2 line-clamp-1 break-words text-xs text-navy-brand">{[format, book.code, book.category_name].filter(Boolean).join(' · ')}</p>}
                </div>
                <ArrowUpRight size={16} className="shrink-0 text-content-secondary transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </Link>
            </li>
          );
        })}
      </ul>}
      {pagination && pagination.totalPages > 1 && <nav aria-label="Страницы каталога" className="flex flex-wrap items-center justify-center gap-2 border-t border-surface-border pt-4">
        {pagination.page > 1 && <Link className={button} to={`/library?${nextParams(pagination.page - 1)}`}>Назад</Link>}
        <span className="px-1 text-sm tabular-nums text-content-secondary">Страница {pagination.page} из {pagination.totalPages}</span>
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
  const meta = [book.code, book.year, fileFormat(book)].filter(Boolean).join(' · ');

  return (
    <article className="portal-paper overflow-hidden">
      <div className="grid sm:grid-cols-[minmax(13rem,1fr)_2.7fr]">
        <div className="grid place-items-center border-b border-surface-border bg-[#e8ebe4] p-5 sm:border-b-0 sm:border-r sm:p-8">
          <BookCover book={book} large />
        </div>
        <div className="min-w-0 self-center p-5 sm:p-9 lg:p-12">
          {book.category_name && <p className="mb-2 text-sm font-semibold text-navy-brand">{book.category_name}</p>}
          <h1 className="display-serif break-words text-3xl leading-tight text-navy-deep sm:text-4xl lg:text-5xl">{book.title}</h1>
          {book.author && <p className="mt-3 break-words text-base text-content-secondary">{book.author}</p>}
          {meta && <p className="mt-2 break-words text-sm text-content-secondary">{meta}</p>}
          <a className="portal-button portal-primary mt-5" href={book.open_url}>Открыть файл <ArrowRight size={16} aria-hidden="true" /></a>
        </div>
      </div>
      {(book.description || canEdit) && <div className="space-y-5 border-t border-surface-border p-5 sm:p-8">
        {book.description && <section>
          <h2 className="mb-2 text-lg font-bold text-navy-deep">Описание</h2>
          <p className="max-w-3xl whitespace-pre-wrap break-words text-sm leading-relaxed text-content-secondary">{book.description}</p>
        </section>}
        {canEdit && <LibraryBookEditor book={book} categories={categories} onSave={setBook} />}
      </div>}
    </article>
  );
}
