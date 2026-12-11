import { useEffect, useState } from 'react';
import { CadetCourse } from '../../../types/cadet';
import { errorMessage } from '../../../services/api';
import { courseService } from '../../../services/courseService';
import { CadetCoursesList } from './CadetCoursesList';
import { CadetCourseDetail } from './CadetCourseDetail';
import { CadetCatalog, CadetTopic } from './CadetCatalog';

interface CoursesProps {
  selectedCourseId: string | null;
  selectedTopicId: string | null;
  selectedSectionId: string | null;
  onSelectCourse: (id: string | null) => void;
  onCloseTopic: () => void;
  isTeacher: boolean;
  instructorName?: string;
}

export function CadetCoursesSection({ selectedCourseId, selectedTopicId, selectedSectionId, onSelectCourse, onCloseTopic, isTeacher, instructorName }: CoursesProps) {
  const [courses, setCourses] = useState<CadetCourse[] | null>(null);
  const [issue, setIssue] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [importing, setImporting] = useState(false);
  const [importNotice, setImportNotice] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    void courseService.list(controller.signal).then(setCourses).catch((error: unknown) => {
      if (!controller.signal.aborted) setIssue(errorMessage(error));
    });
    return () => controller.abort();
  }, [attempt]);

  const updateCourse = (updated: CadetCourse) => {
    setCourses((previous) => {
      const current = previous ?? [];
      return current.some((item) => item.id === updated.id)
        ? current.map((item) => item.id === updated.id ? updated : item)
        : [...current, updated];
    });
  };

  const importBrowser = async () => {
    setImporting(true);
    setImportNotice('');
    try {
      setCourses(await courseService.importBrowserCatalog());
      setImportNotice('Сохранённые в браузере дисциплины, разделы и темы добавлены. Совпадающие записи на сервере сохранены.');
    } catch (error) {
      setImportNotice(errorMessage(error));
    } finally {
      setImporting(false);
    }
  };

  if (issue) return <p role="alert" className="p-4 text-military-red">{issue} <button type="button" className="underline" onClick={() => { setIssue(''); setAttempt((value) => value + 1); }}>Повторить</button></p>;
  if (!courses) return <p role="status" className="p-4 text-content-secondary">Загружаем дисциплины…</p>;

  const selectedCourse = courses.find((course) => course.id === selectedCourseId);
  if (!isTeacher) {
    if (selectedTopicId) {
      const lesson = selectedCourse?.lessons.find((item) => item.id === selectedTopicId);
      return selectedCourse && lesson
        ? <CadetTopic key={lesson.id} course={selectedCourse} lesson={lesson} onBack={onCloseTopic} />
        : <p role="status" className="p-4">Тема недоступна. <button type="button" className="text-military-blue underline" onClick={onCloseTopic}>К дисциплинам</button></p>;
    }
    return <CadetCatalog courses={courses} openCourseId={selectedCourseId} openSectionId={selectedSectionId} />;
  }

  if (selectedCourse) {
    return <CadetCourseDetail key={selectedCourse.id} course={selectedCourse} onCourseChange={updateCourse} onBack={() => onSelectCourse(null)} isTeacher instructorName={instructorName} />;
  }
  return (
    <div className="space-y-3">
      {courseService.hasBrowserCatalog() && (
        <div className="flex flex-wrap items-center gap-3 rounded-lg border border-surface-border bg-white px-4 py-2">
          <button type="button" disabled={importing} onClick={() => void importBrowser()} className="min-h-10 text-sm font-semibold text-military-blue underline">
            {importing ? 'Импортируем…' : 'Импортировать курсы из этого браузера'}
          </button>
          {importNotice && <p role="status" className="text-sm text-content-secondary">{importNotice}</p>}
        </div>
      )}
      <CadetCoursesList courses={courses} onSelectCourse={onSelectCourse} onCourseCreated={updateCourse} isTeacher instructorName={instructorName} />
    </div>
  );
}
