import React from 'react';
import { ChevronDown, ChevronRight, Clock, User, BookOpen, HelpCircle, FileText, Lock } from 'lucide-react';
import { CourseLesson, LessonMaterial } from '../../../types/cadet';
import { CadetMaterialCard } from './CadetMaterialCard';

interface CadetLessonItemProps {
  lesson: CourseLesson;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onPreviewMaterial: (material: LessonMaterial, lessonTitle: string) => void;
  onDownloadMaterial: (material: LessonMaterial) => void;
  isTeacher?: boolean;
  onStatusChange?: (newStatus: 'published' | 'draft' | 'scheduled') => void;
}

export const CadetLessonItem: React.FC<CadetLessonItemProps> = ({
  lesson,
  isExpanded,
  onToggleExpand,
  onPreviewMaterial,
  onDownloadMaterial,
  isTeacher = false,
  onStatusChange,
}) => {
  const lessonStatus = lesson.status || 'published';
  const isLockedForCadet = !isTeacher && (lessonStatus === 'draft' || (lessonStatus === 'scheduled'));

  return (
    <div
      className={`border rounded-xl overflow-hidden transition-all duration-200 bg-white ${
        isExpanded
          ? 'border-military-blue/40 shadow-sm'
          : 'border-surface-border hover:border-slate-300 shadow-xs'
      }`}
    >
      {/* Lesson Header Button */}
      <button
        type="button"
        onClick={onToggleExpand}
        aria-expanded={isExpanded}
        className="w-full px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50/80 transition-colors"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-surface-border bg-slate-50 text-xs font-bold text-navy-deep"
          >
            {lesson.number}
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-xs sm:text-sm font-bold text-navy-deep">
                Занятие {lesson.number}. {lesson.title}
              </h3>
              {isLockedForCadet && (
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                  <Lock className="w-3 h-3 text-amber-600" />
                  <span>{lesson.scheduledDate ? `Откроется ${lesson.scheduledDate}` : 'Доступ по расписанию'}</span>
                </span>
              )}
            </div>

            <p className="text-[11px] sm:text-xs text-content-secondary line-clamp-1 mt-0.5">
              {lesson.description}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md hidden sm:inline-block">
            {lesson.materials.length} файл(ов)
          </span>

          <div className="w-6 h-6 rounded-md bg-slate-100 flex items-center justify-center text-slate-600 group-hover:bg-slate-200 transition-colors">
            {isExpanded ? (
              <ChevronDown className="w-4 h-4 text-military-blue" />
            ) : (
              <ChevronRight className="w-4 h-4" />
            )}
          </div>
        </div>
      </button>
          {isTeacher && (
            <div
              className="mx-3 mb-2 flex w-fit flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1 text-[11px] font-bold"
            >
              <button
                type="button"
                onClick={() => onStatusChange?.('published')}
                className={`px-2 py-0.5 rounded ${
                  lessonStatus === 'published'
                    ? 'bg-emerald-600 text-white shadow-2xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
                title="Открыто курсантам"
              >
                Открыто
              </button>
              <button
                type="button"
                onClick={() => onStatusChange?.('scheduled')}
                className={`px-2 py-0.5 rounded ${
                  lessonStatus === 'scheduled'
                    ? 'bg-blue-600 text-white shadow-2xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
                title="Открывать по расписанию"
              >
                По расписанию
              </button>
              <button
                type="button"
                onClick={() => onStatusChange?.('draft')}
                className={`px-2 py-0.5 rounded ${
                  lessonStatus === 'draft'
                    ? 'bg-amber-600 text-white shadow-2xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
                title="Скрыто (черновик)"
              >
                Черновик
              </button>
            </div>
          )}

      {/* Expanded Details and Materials */}
      {isExpanded && (
        <div className="px-4 sm:px-5 py-4 bg-slate-50/60 border-t border-surface-border space-y-4 animate-slide-up">
          {/* Metadata banner */}
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600 bg-white p-3 rounded-lg border border-surface-border">
            <div className="flex items-center gap-4 flex-wrap">
              <div className="flex items-center gap-1.5 font-medium text-navy-deep">
                <Clock className="w-3.5 h-3.5 text-military-blue" />
                <span>{lesson.hours} акад. ч</span>
              </div>
              <div className="flex items-center gap-1.5 text-content-secondary">
                <User className="w-3.5 h-3.5 text-slate-400" />
                <span>Преподаватель: {lesson.instructor || 'не указан'}</span>
              </div>
            </div>

            <span className="text-[11px] font-semibold text-military-blue">
              Всего материалов: {lesson.materials.length}
            </span>
          </div>

          {lesson.description && <div className="bg-white p-4 rounded-xl border border-surface-border space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-navy-deep uppercase tracking-wider">
              <FileText className="w-4 h-4 text-military-blue" />
              <span>Описание темы</span>
            </div>
            <p className="whitespace-pre-wrap break-words text-sm text-slate-700 leading-relaxed">{lesson.description}</p>
          </div>}

          {!!lesson.questions?.length && <div className="bg-white p-4 rounded-xl border border-surface-border space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-bold text-navy-deep uppercase tracking-wider">
              <HelpCircle className="w-4 h-4 text-amber-600" />
              <span>Вопросы для самоконтроля:</span>
            </div>
            <ul className="list-disc list-inside text-xs text-slate-700 space-y-1.5 pl-1">
              {lesson.questions.map((question) => <li key={question.id}>{question.question}</li>)}
            </ul>
          </div>}

          <div className="space-y-2">
            <div className="text-xs font-bold text-navy-deep uppercase tracking-wider flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-military-blue" />
              Учебные материалы
            </div>
            {lesson.materials.map((mat) => (
              <CadetMaterialCard
                key={mat.id}
                material={mat}
                onPreview={(m) => onPreviewMaterial(m, `Занятие ${lesson.number}. ${lesson.title}`)}
                onDownload={onDownloadMaterial}
              />
            ))}
            {!lesson.materials.length && <p className="text-sm text-content-secondary">Материалы пока не добавлены.</p>}
          </div>
        </div>
      )}
    </div>
  );
};
