import React, { useState } from 'react';
import { ArrowLeft, CheckCircle, ChevronsUpDown, Plus, ArrowUp, ArrowDown, Trash2, Edit3, Eye, FolderPlus } from 'lucide-react';
import { CadetCourse, LessonMaterial } from '../../../types/cadet';
import { CadetCourseHero } from './CadetCourseHero';
import { CadetLessonItem } from './CadetLessonItem';
import { CadetMaterialPreviewModal } from './CadetMaterialPreviewModal';
import { AddLessonModal } from './AddLessonModal';
import { errorMessage } from '../../../services/api';
import { courseService, groupCourseLessons, openMaterial } from '../../../services/courseService';

interface CadetCourseDetailProps {
  course: CadetCourse;
  onBack: () => void;
  onCourseChange: (course: CadetCourse) => void;
  isTeacher?: boolean;
  instructorName?: string;
}

export const CadetCourseDetail: React.FC<CadetCourseDetailProps> = ({
  course,
  onBack,
  onCourseChange,
  isTeacher = false,
  instructorName = 'Преподаватель',
}) => {
  const currentCourse = course;
  const [pending, setPending] = useState(false);
  const [issue, setIssue] = useState('');
  const [materialForTopic, setMaterialForTopic] = useState<string | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [expandedLessonId, setExpandedLessonId] = useState<string>(
    course.lessons[0]?.id || ''
  );
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [previewMaterial, setPreviewMaterial] = useState<{
    material: LessonMaterial;
    lessonTitle: string;
  } | null>(null);

  const totalMaterials = course.lessons.reduce(
    (acc, l) => acc + l.materials.length,
    0
  );

  const handleToggleAll = () => {
    if (expandedLessonId) {
      setExpandedLessonId('');
    } else {
      setExpandedLessonId(course.lessons[0]?.id || '');
    }
  };

  const mutate = async (action: () => Promise<CadetCourse>, notice?: string) => {
    setPending(true);
    setIssue('');
    try {
      const updated = await action();
      onCourseChange(updated);
      if (notice) setActionNotice(notice);
      return updated;
    } catch (error) {
      setIssue(errorMessage(error));
      throw error;
    } finally {
      setPending(false);
    }
  };

  const handleAddSection = () => {
    const title = window.prompt('Название нового раздела')?.trim();
    if (title && !pending) void mutate(() => courseService.addSectionToCourse(course.id, title), 'Раздел добавлен.').catch(() => undefined);
  };

  const handleDeleteLesson = (lessonId: string, lessonTitle: string) => {
    if (!pending && window.confirm(`Архивировать тему «${lessonTitle}»?`)) {
      void mutate(() => courseService.archiveLesson(course.id, lessonId), 'Тема перенесена в архив.').catch(() => undefined);
    }
  };

  const handleMoveLesson = (lessonId: string, direction: 'up' | 'down') => {
    if (!pending) void mutate(() => courseService.moveLesson(course.id, lessonId, direction)).catch(() => undefined);
  };

  const groups = groupCourseLessons(course);

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Top Navigation & Breadcrumbs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold text-navy-deep bg-white hover:bg-slate-50 border border-surface-border hover:border-slate-300 rounded-lg shadow-xs transition-colors self-start"
          title="Вернуться к каталогу курсов"
        >
          <ArrowLeft className="w-4 h-4 text-military-blue" />
          <span>Назад ко всем курсам</span>
        </button>

        <nav aria-label="Хлебные крошки" className="flex items-center gap-1.5 text-xs text-content-secondary">
          <button
            type="button"
            onClick={onBack}
            className="hover:text-navy-deep hover:underline transition-colors"
          >
            Курсы военной подготовки
          </button>
          <span>/</span>
          <span className="font-semibold text-navy-deep truncate max-w-[240px] sm:max-w-none">
            {course.title}
          </span>
        </nav>
      </div>

      {/* Hero Course Card */}
      <CadetCourseHero
        course={course}
        totalMaterials={totalMaterials}
      />

      {issue && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm text-military-red">{issue}</p>}
      {/* Action Notification Toast */}
      {actionNotice && (
        <div
          role="status"
          className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl text-xs sm:text-sm flex items-center justify-between gap-2 shadow-xs animate-slide-up"
        >
          <div className="flex items-center gap-2.5">
            <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="font-medium">{actionNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setActionNotice(null)}
            className="text-emerald-700 hover:text-emerald-900 text-xs font-bold px-2 py-0.5"
          >
            Закрыть
          </button>
        </div>
      )}

      {/* Lessons and Materials Section */}
      <div className="bg-white border border-surface-border rounded-xl shadow-card p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-surface-border">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-navy-deep">
              Тематический план и учебные материалы курса
            </h2>
            <p className="text-xs text-content-secondary mt-0.5">
              Нажмите на занятие для просмотра лекционных презентаций, методичек и вопросов самоконтроля
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
            {isTeacher && (
              <>
                <button
                  type="button"
                  onClick={() => setIsEditMode(!isEditMode)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold rounded-md transition-colors shadow-2xs cursor-pointer ${
                    isEditMode
                      ? 'bg-amber-600 text-white hover:bg-amber-700'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200'
                  }`}
                  title="Переключить режим редактирования (как в Moodle)"
                >
                  {isEditMode ? <Eye className="w-3.5 h-3.5" /> : <Edit3 className="w-3.5 h-3.5" />}
                  <span>{isEditMode ? 'Глазами курсанта' : 'Режим редактирования'}</span>
                </button>

                {isEditMode && (
                  <button
                    type="button"
                    onClick={handleAddSection}
                    disabled={pending}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-md transition-colors"
                    title="Добавить модуль/раздел"
                  >
                    <FolderPlus className="w-3.5 h-3.5 text-military-blue" />
                    <span>Раздел</span>
                  </button>
                )}

              <button
                type="button"
                onClick={() => setIsAddModalOpen(true)}
                disabled={pending}
                className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold text-white bg-military-blue hover:bg-navy-deep rounded-md transition-colors shadow-2xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Добавить занятие</span>
              </button>
              </>
            )}
            <button
              type="button"
              onClick={handleToggleAll}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-600 hover:text-navy-deep bg-slate-100 hover:bg-slate-200/80 rounded-md transition-colors"
            >
              <ChevronsUpDown className="w-3.5 h-3.5" />
              <span>{expandedLessonId ? 'Свернуть' : 'Развернуть'}</span>
            </button>

            <span className="text-xs font-semibold text-military-blue bg-blue-50 px-2.5 py-1 rounded-md border border-blue-200">
              {currentCourse.lessons.length} занятий
            </span>
          </div>
        </div>

        {/* Lessons List */}
        <div className="space-y-3">
          {groups.map((section) => (
            <section key={section.id} className="space-y-2">
              <h3 className="text-sm font-bold text-navy-deep">{section.title}</h3>
              {!section.lessons.length && <p className="text-sm text-content-secondary">В разделе пока нет тем.</p>}
              {section.lessons.map((lesson, idx) => (
            <div key={lesson.id} className="relative group/edit">
            <CadetLessonItem
              lesson={lesson}
              isTeacher={isEditMode}
              onStatusChange={(newStatus) => {
                if (pending) return;
                const scheduledDate = newStatus === 'scheduled' ? window.prompt('Дата открытия темы (ГГГГ-ММ-ДД)', /^\\d{4}-\\d{2}-\\d{2}$/.test(lesson.scheduledDate ?? '') ? lesson.scheduledDate : '')?.trim() : undefined;
                if (newStatus === 'scheduled' && !scheduledDate) return;
                void mutate(() => courseService.updateLessonStatus(course.id, lesson.id, newStatus, scheduledDate), 'Доступ к теме обновлён.').catch(() => undefined);
              }}
              isExpanded={lesson.id === expandedLessonId}
              onToggleExpand={() =>
                setExpandedLessonId(
                  lesson.id === expandedLessonId ? '' : lesson.id
                )
              }
              onPreviewMaterial={(material, lessonTitle) =>
                setPreviewMaterial({ material, lessonTitle })
              }
              onDownloadMaterial={openMaterial}
            />
            {isEditMode && (
              <div className="mt-1 flex flex-wrap items-center gap-2 px-2">
                <button
                  type="button"
                  disabled={pending || idx === 0}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleMoveLesson(lesson.id, 'up');
                  }}
                  className="p-1 text-slate-400 hover:text-military-blue disabled:opacity-30 disabled:cursor-not-allowed"
                  title="Переместить занятие выше"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={pending || idx === section.lessons.length - 1}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleMoveLesson(lesson.id, 'down');
                  }}
                  className="p-1 text-slate-400 hover:text-military-blue disabled:opacity-30 disabled:cursor-not-allowed"
                  title="Переместить занятие ниже"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteLesson(lesson.id, lesson.title);
                  }}
                  className="p-1 text-slate-400 hover:text-military-red ml-0.5"
                  disabled={pending}
                  title="Архивировать тему"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
                <button type="button" disabled={pending} onClick={() => setMaterialForTopic(lesson.id)} className="min-h-9 text-xs font-semibold text-military-blue underline">Добавить материал</button>
              </div>
            )}
            {materialForTopic === lesson.id && (
              <form className="mt-2 flex flex-wrap items-end gap-2 rounded-lg border border-surface-border bg-slate-50 p-3" onSubmit={(event) => {
                event.preventDefault();
                const data = new FormData(event.currentTarget);
                const title = String(data.get('title') ?? '').trim();
                const url = String(data.get('url') ?? '').trim();
                if (pending || !title || !url) return;
                void mutate(() => courseService.addMaterial(course.id, lesson.id, {
                  id: crypto.randomUUID(), title, url, type: 'document', format: 'LINK', fileName: title, fileSize: '',
                }), 'Материал добавлен.').then(() => setMaterialForTopic(null)).catch(() => undefined);
              }}>
                <label className="grid w-full gap-1 text-xs sm:w-auto">Название материала<input autoFocus name="title" required maxLength={255} className="rounded-md border border-surface-border px-2 py-2 text-sm" /></label>
                <label className="grid w-full gap-1 text-xs sm:w-auto">Ссылка на материал<input name="url" type="url" required maxLength={2048} className="rounded-md border border-surface-border px-2 py-2 text-sm" /></label>
                <button type="submit" disabled={pending} className="min-h-9 rounded-md bg-military-blue px-3 text-xs text-white">Сохранить ссылку</button>
                <button type="button" disabled={pending} onClick={() => setMaterialForTopic(null)} className="min-h-9 px-2 text-xs underline">Отмена</button>
              </form>
            )}
            </div>
              ))}
            </section>
          ))}
        </div>
      </div>

      {/* Bottom Navigation & Summary Bar */}
      <div className="pt-3 flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-4 rounded-xl border border-surface-border shadow-xs">
        <button
          type="button"
          onClick={onBack}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg shadow-2xs transition-colors"
        >
          <ArrowLeft className="w-4 h-4 text-slate-500" />
          <span>Вернуться к списку курсов</span>
        </button>

        <div className="text-xs text-content-secondary font-medium">
          Всего тем в дисциплине: <span className="font-bold text-navy-deep">{course.lessons.length}</span> ({course.totalHours} акад. часов)
        </div>
      </div>

      {/* Quick Preview Modal */}
      {previewMaterial && (
        <CadetMaterialPreviewModal
          material={previewMaterial.material}
          lessonTitle={previewMaterial.lessonTitle}
          onClose={() => setPreviewMaterial(null)}
          onDownload={openMaterial}
        />
      )}

      {/* Modal for adding lesson (Teacher / Management) */}
      {isTeacher && (
        <AddLessonModal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          instructorName={instructorName}
          sections={course.sections ?? []}
          onAddLesson={async (lessonData) => {
            const updated = await mutate(() => courseService.addLessonToCourse(course.id, lessonData), 'Тема сохранена.');
            const newLesson = updated.lessons.find((item) => !course.lessons.some((previous) => previous.id === item.id));
            if (newLesson) setExpandedLessonId(newLesson.id);
          }}
        />
      )}
    </div>
  );
};
