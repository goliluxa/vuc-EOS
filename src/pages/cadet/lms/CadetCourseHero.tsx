import { BookMarked, Clock3, FileText } from 'lucide-react';
import { CadetCourse } from '../../../types/cadet';

export function CadetCourseHero({ course, totalMaterials }: { course: CadetCourse; totalMaterials: number }) {
  return (
    <section className="portal-ink rounded-2xl p-5 sm:p-7" aria-labelledby="course-title">
      <p className="text-sm font-semibold text-[#dce8bb]">{[course.code, course.department].filter(Boolean).join(' · ')}</p>
      <h2 id="course-title" className="mt-1 break-words text-2xl font-bold tracking-tight sm:text-3xl">{course.title}</h2>
      {course.description && <p className="mt-3 max-w-[65ch] whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-200">{course.description}</p>}
      <ul className="mt-5 flex flex-wrap gap-2 text-sm text-slate-100">
        <li className="flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/10 px-2.5 py-1.5"><Clock3 size={16} aria-hidden="true" /> {course.totalHours} акад. ч</li>
        <li className="flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/10 px-2.5 py-1.5"><BookMarked size={16} aria-hidden="true" /> Темы: {course.lessons.length}</li>
        <li className="flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/10 px-2.5 py-1.5"><FileText size={16} aria-hidden="true" /> Материалы: {totalMaterials}</li>
      </ul>
    </section>
  );
}
