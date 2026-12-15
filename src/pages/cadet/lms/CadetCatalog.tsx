import { useState } from 'react';
import { createSearchParams, Link } from 'react-router-dom';
import { ArrowLeft, BookOpen, ChevronDown, ChevronRight, FileText } from 'lucide-react';
import { CadetCourse, CourseLesson, LessonMaterial } from '../../../types/cadet';
import { groupCourseLessons, openMaterial } from '../../../services/courseService';
import { CadetLessonItem } from './CadetLessonItem';
import { CadetMaterialPreviewModal } from './CadetMaterialPreviewModal';

interface CatalogProps {
  courses: CadetCourse[];
  openCourseId: string | null;
  openSectionId: string | null;
}

export function CadetCatalog({ courses, openCourseId, openSectionId }: CatalogProps) {
  if (!courses.length) return <p className="rounded-xl border border-surface-border bg-white p-5 text-sm text-content-secondary">Дисциплины пока не опубликованы.</p>;

  return (
    <section aria-label="Дисциплины" className="space-y-3">
      {courses.map((course) => (
        <details key={course.id} open={openCourseId === course.id || undefined} className="portal-paper group/course">
          <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 rounded-2xl p-3 hover:bg-slate-50 sm:px-4 [&::-webkit-details-marker]:hidden">
            <span className="portal-icon"><BookOpen size={20} aria-hidden="true" /></span>
            <span className="min-w-0 flex-1 break-words font-bold text-navy-deep">{course.title}</span>
            <span className="hidden rounded-md bg-surface-bg px-2 py-1 text-xs font-semibold text-content-secondary sm:inline">{course.code}</span>
            <ChevronDown className="h-4 w-4 shrink-0 text-military-blue transition-transform group-open/course:rotate-180 motion-reduce:transition-none" aria-hidden="true" />
          </summary>
          <div className="space-y-2 border-t border-surface-border p-3 sm:p-4">
            {groupCourseLessons(course).map((section) => (
              <details key={section.id} open={(openCourseId === course.id && openSectionId === section.id) || undefined} className="group/section rounded-lg border border-surface-border bg-slate-50/60">
                <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-navy-deep [&::-webkit-details-marker]:hidden">
                  <ChevronRight className="h-4 w-4 shrink-0 text-military-blue transition-transform group-open/section:rotate-90 motion-reduce:transition-none" aria-hidden="true" />
                  <span className="min-w-0 flex-1 break-words">{section.title}</span>
                  <span aria-label={`Тем: ${section.lessons.length}`} className="text-xs text-content-secondary">{section.lessons.length}</span>
                </summary>
                <ul className="space-y-1 px-2 pb-2 sm:pl-8">
                  {section.lessons.map((lesson) => (
                    <li key={lesson.id}>
                      <Link to={{ search: createSearchParams({ section: 'courses', course: course.id, module: section.id, topic: lesson.id }).toString() }} className="flex min-h-11 w-full items-center gap-2 rounded-md px-2 text-left text-sm font-medium text-military-blue hover:bg-blue-50 focus-visible:outline focus-visible:outline-2">
                        <FileText className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span className="min-w-0 break-words">{lesson.title}</span>
                      </Link>
                    </li>
                  ))}
                  {!section.lessons.length && <li className="px-2 py-2 text-sm text-content-secondary">В разделе пока нет опубликованных тем.</li>}
                </ul>
              </details>
            ))}
          </div>
        </details>
      ))}
    </section>
  );
}

export function CadetTopic({ course, lesson, onBack }: { course: CadetCourse; lesson: CourseLesson; onBack: () => void }) {
  const [preview, setPreview] = useState<LessonMaterial | null>(null);
  const [expanded, setExpanded] = useState(true);
  const section = groupCourseLessons(course).find((group) => group.lessons.some((item) => item.id === lesson.id));
  return (
    <article className="space-y-4">
      <button type="button" autoFocus onClick={onBack} className="inline-flex min-h-11 items-center gap-2 rounded-md border border-surface-border bg-white px-3 text-sm font-semibold text-military-blue">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> К дисциплинам
      </button>
      <p className="text-sm text-content-secondary">{course.title} / {section?.title}</p>
      <CadetLessonItem
        lesson={lesson}
        isExpanded={expanded}
        onToggleExpand={() => setExpanded((value) => !value)}
        onPreviewMaterial={setPreview}
        onDownloadMaterial={openMaterial}
      />
      {preview && <CadetMaterialPreviewModal material={preview} lessonTitle={lesson.title} onClose={() => setPreview(null)} onDownload={openMaterial} />}
    </article>
  );
}
