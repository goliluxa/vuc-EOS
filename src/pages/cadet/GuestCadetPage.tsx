import { useEffect, useState } from 'react';
import { BookMarked, BookOpen, Calendar } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { BrandLogo } from '../../components/BrandLogo';
import { errorMessage } from '../../services/api';
import { courseService, CourseOverview } from '../../services/courseService';
import { LIBRARY_LINK } from '../../services/libraryLink';
const navClass = 'inline-flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-semibold text-navy-deep hover:bg-slate-100 aria-[current=page]:bg-navy-deep aria-[current=page]:text-white';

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
        <li key={course.id} className="portal-paper flex gap-3 p-4 sm:p-5">
          <span className="portal-icon"><BookMarked size={20} aria-hidden="true" /></span>
          <div className="min-w-0">
            <h2 className="break-words font-bold text-navy-deep">{course.title}</h2>
            <p className="mt-1 text-sm text-content-secondary">{course.code} · {course.totalHours} ч</p>
          </div>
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
      <header className="site-bar">
        <div className="site-container flex min-h-16 items-center justify-between gap-3">
          <BrandLogo size="sm" />
          <Link to="/login" className="portal-button portal-secondary shrink-0">Вход с паролем</Link>
        </div>
      </header>
      <main className="site-container space-y-4 py-5 sm:py-8">
        <div className="portal-ink rounded-[1.5rem] px-5 py-7 sm:px-9 sm:py-10">
          <h1 className="display-serif text-3xl sm:text-5xl">Гостевой доступ</h1>
          <p className="mt-2 text-sm text-slate-200 sm:text-base">Список дисциплин и электронная библиотека доступны без пароля.</p>
        </div>
        <nav aria-label="Разделы" className="portal-paper flex flex-wrap gap-1 p-2">
          <Link to="?section=courses" aria-current={!showSchedule ? 'page' : undefined} className={navClass}>
            <BookMarked className="h-4 w-4" aria-hidden="true" /> Курсы
          </Link>
          <Link to="?section=schedule" aria-current={showSchedule ? 'page' : undefined} className={navClass}>
            <Calendar className="h-4 w-4" aria-hidden="true" /> Расписание
          </Link>
          <a href={LIBRARY_LINK} className={navClass}>
            <BookOpen className="h-4 w-4" aria-hidden="true" /> Библиотека
          </a>
        </nav>
        {showSchedule ? (
          <div className="portal-paper space-y-3 p-5">
            <h2 className="text-lg font-bold tracking-tight text-navy-deep">Расписание занятий</h2>
            <p className="text-sm text-content-secondary">Войдите, чтобы увидеть расписание своей группы или взвода.</p>
            <Link to="/login" className="portal-button portal-primary">Вход в кабинет</Link>
          </div>
        ) : <GuestCourseList />}
      </main>
    </div>
  );
}
