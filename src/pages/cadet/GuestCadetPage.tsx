import { useEffect, useState } from 'react';
import { BookMarked, BookOpen, Calendar, ExternalLink } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { BrandLogo } from '../../components/BrandLogo';
import { errorMessage } from '../../services/api';
import { courseService, CourseOverview } from '../../services/courseService';
import { LIBRARY_EXTERNAL_URL } from '../../services/libraryService';
import { CadetScheduleSection } from './lms/CadetScheduleSection';

const platoons = ['141', '142'];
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
  const [params, setParams] = useSearchParams();
  const showSchedule = params.get('section') === 'schedule';
  const platoon = platoons.find((number) => number === params.get('platoon')) ?? platoons[0];
  const scheduleUrl = `?section=schedule&platoon=${platoon}`;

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
          <Link to={`?section=courses&platoon=${platoon}`} aria-current={!showSchedule ? 'page' : undefined} className={navClass}>
            <BookMarked className="h-4 w-4" aria-hidden="true" /> Курсы
          </Link>
          <Link to={scheduleUrl} aria-current={showSchedule ? 'page' : undefined} className={navClass}>
            <Calendar className="h-4 w-4" aria-hidden="true" /> Расписание
          </Link>
          <a href={LIBRARY_EXTERNAL_URL} target="_blank" rel="noopener noreferrer" aria-label="Библиотека (откроется в новой вкладке)" className={navClass}>
            <BookOpen className="h-4 w-4" aria-hidden="true" /> Библиотека <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </nav>
        {showSchedule ? (
          <>
            <div className="flex flex-wrap items-center gap-3 text-sm font-semibold text-navy-deep">
              <label htmlFor="guest-platoon">Взвод</label>
              <select
                id="guest-platoon"
                className="min-h-11 rounded-md border border-surface-border bg-white px-3"
                value={platoon}
                onChange={(event) => setParams({ section: 'schedule', platoon: event.target.value })}
              >
                {platoons.map((number) => <option key={number} value={number}>{number}</option>)}
              </select>
            </div>
            <CadetScheduleSection key={platoon} initialPlatoon={`Взвод ${platoon}`} />
          </>
        ) : <GuestCourseList />}
      </main>
    </div>
  );
}
