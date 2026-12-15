import { useState } from 'react';
import { ArrowUpRight, BookMarked, Plus, Search } from 'lucide-react';
import { CadetCourse } from '../../../types/cadet';
import { CreateCourseModal } from './CreateCourseModal';
import { courseService } from '../../../services/courseService';

interface CadetCoursesListProps {
  courses: CadetCourse[];
  onSelectCourse: (courseId: string) => void;
  onCourseCreated: (course: CadetCourse) => void;
  instructorName?: string;
}

export function CadetCoursesList({ courses, onSelectCourse, onCourseCreated, instructorName }: CadetCoursesListProps) {
  const [creating, setCreating] = useState(false);
  const [query, setQuery] = useState('');
  const term = query.trim().toLocaleLowerCase('ru');
  const shown = courses.filter(course => `${course.title} ${course.code}`.toLocaleLowerCase('ru').includes(term));

  return (
    <section aria-labelledby="courses-list-heading" className="space-y-4">
      <div className="portal-paper flex flex-wrap items-center justify-between gap-3 p-4 sm:p-5">
        <h2 id="courses-list-heading" className="flex items-center gap-3 text-lg font-bold tracking-tight text-navy-deep"><span className="portal-icon"><BookMarked size={21} aria-hidden="true" /></span> Учебные дисциплины</h2>
        <div className="flex flex-wrap gap-2">
          {courses.length > 0 && <label className="flex min-w-0 items-center gap-2 rounded-lg border border-surface-border px-3 text-content-secondary">
            <Search size={17} className="shrink-0" aria-hidden="true" />
            <input type="search" aria-label="Поиск дисциплин" placeholder="Название или шифр" value={query} onChange={(event) => setQuery(event.target.value)} className="min-h-11 min-w-0 bg-transparent text-sm" />
          </label>}
          <button type="button" className="portal-button portal-primary" onClick={() => setCreating(true)}><Plus size={18} aria-hidden="true" /> Создать дисциплину</button>
        </div>
      </div>
      {!shown.length && <p className="portal-paper p-5 text-sm text-content-secondary">{term ? 'Дисциплины не найдены.' : 'Дисциплины пока не добавлены.'}</p>}
      {shown.length > 0 && <ul className="grid gap-3 md:grid-cols-2">
        {shown.map(course => <li key={course.id} className="min-w-0">
          <button type="button" onClick={() => onSelectCourse(course.id)} className="portal-paper group flex h-full w-full items-start gap-3 p-4 text-left transition-all hover:-translate-y-0.5 hover:border-navy-brand/40 sm:p-5">
            <span className="portal-icon"><BookMarked size={20} aria-hidden="true" /></span>
            <div className="min-w-0 flex-1">
              <p className="break-words text-xs font-semibold text-navy-brand">{course.code}</p>
              <h3 className="mt-0.5 break-words font-bold text-navy-deep sm:text-lg">{course.title}</h3>
              {course.description && <p className="mt-1 line-clamp-2 break-words text-sm text-content-secondary">{course.description}</p>}
              <p className="mt-2 text-sm text-content-secondary">{course.totalHours} акад. ч · Темы: {course.lessons.length}</p>
            </div>
            <ArrowUpRight size={17} className="mt-1 shrink-0 text-navy-brand transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </button>
        </li>)}
      </ul>}
      <CreateCourseModal isOpen={creating} onClose={() => setCreating(false)} defaultInstructor={instructorName} onCreateCourse={async (data) => {
        const course = await courseService.createCourse(data);
        onCourseCreated(course);
        onSelectCourse(course.id);
      }} />
    </section>
  );
}
