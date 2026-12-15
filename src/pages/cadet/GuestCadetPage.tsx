import { useEffect, useState } from 'react';
import { BookMarked, BookOpen, Calendar } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { LIBRARY_LINK } from '../../services/libraryLink';
import { BrandLogo } from '../../components/BrandLogo';
import { errorMessage } from '../../services/api';
import { courseService, CourseOverview } from '../../services/courseService';
const navClass = 'inline-flex min-h-11 items-center gap-2 rounded-md px-3 text-sm font-semibold text-navy-deep hover:bg-blue-50 aria-[current=page]:bg-blue-50 aria-[current=page]:text-military-blue';

function GuestCourseList() {
  const [courses, setCourses] = useState<CourseOverview[] | null>(null);
  const [issue, setIssue] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    void courseService.listOverviews(controller.signal).then(setCourses).catch((error: unknown) => {
      if (!controller.signal.aborted) setIssue(errorMessage(error));
    });
    return () => controller.abort();
  }, [attempt]);

  if (issue) return (
    <p role="alert" className="p-4 text-military-red">
      {issue}{' '}
      <button type="button" className="underline" onClick={() => { setIssue(''); setAttempt((value) => value + 1); }}>Повторить</button>
    </p>
  );
  if (!courses) return <p role="status" className="p-4 text-content-secondary">Загружаем дисциплины…</p>;
  if (!courses.length) return <p className="p-4 text-content-secondary">Дисциплины пока не опубликованы.</p>;

  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {courses.map((course) => (
        <li key={course.id} className="rounded-xl border border-surface-border bg-white p-4 shadow-card">
          <h2 className="break-words font-bold text-navy-deep">{course.title}</h2>
          <p className="mt-1 text-sm text-content-secondary">{course.code} · {course.totalHours} ч</p>
        </li>
      ))}
    </ul>
  );
}

export function GuestCadetPage() {
  const [params] = useSearchParams();
  const showSchedule = params.get('section') === 'schedule';

  return (
    <div className="min-h-screen bg-surface-bg text-content-primary">
      <header className="border-b border-surface-border bg-white">
        <div className="mx-auto flex min-h-16 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
          <BrandLogo size="sm" />
          <Link to="/login" className="shrink-0 rounded-md px-3 py-2 text-sm font-semibold text-military-red hover:bg-red-50">Вход с паролем</Link>
        </div>
      </header>
      <main className="mx-auto max-w-5xl space-y-4 px-4 py-6 sm:px-6">
        <h1 className="text-xl font-bold text-navy-deep sm:text-2xl">Анонимный вход курсанта</h1>
        <nav aria-label="Разделы" className="flex flex-wrap gap-1 rounded-xl border border-surface-border bg-white p-2">
          <Link to="?section=courses" aria-current={!showSchedule ? 'page' : undefined} className={navClass}>
            <BookMarked className="h-4 w-4" aria-hidden="true" /> Курсы
          </Link>
          <Link to="?section=schedule" aria-current={showSchedule ? 'page' : undefined} className={navClass}>
            <Calendar className="h-4 w-4" aria-hidden="true" /> Расписание
          </Link>
          <Link to={LIBRARY_LINK} reloadDocument className={navClass}>
            <BookOpen className="h-4 w-4" aria-hidden="true" /> Библиотека
          </Link>
        </nav>
        {showSchedule ? (
          <div className="space-y-2 rounded-xl border border-surface-border bg-white p-4">
            <p className="text-sm text-content-secondary">Войдите, чтобы увидеть расписание своей группы или взвода.</p>
            <Link to="/login" className="inline-flex min-h-11 items-center text-sm font-semibold text-military-blue">Вход в кабинет</Link>
          </div>
        ) : <GuestCourseList />}
      </main>
    </div>
  );
}
