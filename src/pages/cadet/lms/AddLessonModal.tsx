import { FormEvent, useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { CourseLesson, CourseSection } from '../../../types/cadet';
import { errorMessage } from '../../../services/api';

interface AddLessonModalProps {
  onClose: () => void;
  onAddLesson: (data: Omit<CourseLesson, 'id' | 'number'>) => Promise<void>;
  instructorName: string;
  sections: CourseSection[];
  lesson?: CourseLesson;
}

const field = 'w-full rounded-lg border border-surface-border px-3 py-2 text-sm text-content-primary';

export function AddLessonModal({ onClose, onAddLesson, instructorName, sections, lesson }: AddLessonModalProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [status, setStatus] = useState<NonNullable<CourseLesson['status']>>(lesson?.status ?? 'published');
  const [pending, setPending] = useState(false);
  const [issue, setIssue] = useState('');
  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  const close = () => {
    dialog.current?.close();
    onClose();
  };

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending) return;
    const form = event.currentTarget;
    const values = new FormData(form);
    const value = (key: string) => String(values.get(key) ?? '').trim();
    setPending(true);
    setIssue('');
    try {
      await onAddLesson({
        title: value('title'), description: value('description'), hours: Number(value('hours')),
        instructor: value('instructor'), sectionId: value('sectionId') || undefined,
        status, scheduledDate: value('scheduledDate') || undefined, materials: [],
      });
      close();
    } catch (error) {
      setIssue(errorMessage(error));
    } finally {
      setPending(false);
    }
  };

  return (
    <dialog ref={dialog} onCancel={(event) => { event.preventDefault(); if (!pending) close(); }} aria-labelledby="add-topic-title" className="fixed inset-0 m-auto max-h-[90vh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-xl border border-surface-border bg-white p-4 shadow-xl backdrop:bg-navy-deep/60 sm:p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 id="add-topic-title" className="font-bold text-navy-deep">{lesson ? 'Настройки темы' : 'Добавить тему'}</h2>
        <button type="button" disabled={pending} onClick={close} aria-label="Закрыть" className="grid h-11 w-11 place-items-center rounded-lg hover:bg-slate-100"><X className="h-5 w-5" /></button>
      </div>
      <form onSubmit={save}>
        <fieldset disabled={pending} className="space-y-3">
          {issue && <p role="alert" className="text-sm text-military-red">{issue}</p>}
          <label className="grid gap-1 text-sm font-medium">Название темы<input autoFocus name="title" defaultValue={lesson?.title} required maxLength={255} className={field} /></label>
          <div className="grid gap-1 text-sm font-medium">
            <label htmlFor="lesson-section">Раздел</label>
            <select id="lesson-section" name="sectionId" defaultValue={lesson?.sectionId ?? ''} className={field}>
              <option value="">Темы дисциплины</option>
              {sections.map((section) => <option key={section.id} value={section.id}>{section.title}</option>)}
            </select>
          </div>
          <div className="grid gap-1 text-sm font-medium">
            <label htmlFor="lesson-description">Описание</label>
            <textarea id="lesson-description" name="description" defaultValue={lesson?.description} rows={3} maxLength={12000} className={field} />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="grid gap-1 text-sm font-medium">Преподаватель<input name="instructor" defaultValue={lesson?.instructor ?? instructorName} maxLength={128} className={field} /></label>
            <label className="grid gap-1 text-sm font-medium">Академические часы<input name="hours" type="number" defaultValue={lesson?.hours ?? 4} min={1} max={500} required className={field} /></label>
          </div>
          <div className="grid gap-1 text-sm font-medium">
            <label htmlFor="lesson-access">Доступ</label>
            <select id="lesson-access" value={status} onChange={(event) => setStatus(event.target.value as typeof status)} className={field}>
              <option value="published">Опубликовано</option>
              <option value="draft">Черновик</option>
              <option value="scheduled">По расписанию</option>
            </select>
          </div>
          {status === 'scheduled' && <label className="grid gap-1 text-sm font-medium">Дата открытия<input name="scheduledDate" type="date" defaultValue={lesson?.scheduledDate} required className={field} /></label>}
          <button type="submit" disabled={pending} className="min-h-11 rounded-lg bg-military-blue px-4 text-sm font-semibold text-white disabled:opacity-60">{pending ? 'Сохраняем…' : 'Сохранить тему'}</button>
        </fieldset>
      </form>
    </dialog>
  );
}
