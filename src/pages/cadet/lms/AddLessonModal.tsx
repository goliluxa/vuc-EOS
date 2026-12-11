import { FormEvent, useState } from 'react';
import { X } from 'lucide-react';
import { CourseLesson, CourseSection } from '../../../types/cadet';
import { errorMessage } from '../../../services/api';

interface AddLessonModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddLesson: (data: Omit<CourseLesson, 'id' | 'number'>) => Promise<void>;
  instructorName: string;
  sections: CourseSection[];
}

const field = 'w-full rounded-lg border border-surface-border px-3 py-2 text-sm text-content-primary';

export function AddLessonModal({ isOpen, onClose, onAddLesson, instructorName, sections }: AddLessonModalProps) {
  const [status, setStatus] = useState<NonNullable<CourseLesson['status']>>('published');
  const [pending, setPending] = useState(false);
  const [issue, setIssue] = useState('');
  if (!isOpen) return null;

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
      setStatus('published');
      onClose();
    } catch (error) {
      setIssue(errorMessage(error));
    } finally {
      setPending(false);
    }
  };

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="add-topic-title" className="fixed inset-0 z-50 grid place-items-center bg-navy-deep/60 p-4">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border border-surface-border bg-white p-5 shadow-xl" onKeyDown={(event) => {
        if (event.key === 'Escape' && !pending) onClose();
        if (event.key !== 'Tab') return;
        const controls = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled])'));
        const first = controls[0];
        const last = controls.at(-1);
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
        if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
      }}>
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 id="add-topic-title" className="font-bold text-navy-deep">Добавить тему</h2>
          <button type="button" disabled={pending} onClick={onClose} aria-label="Закрыть" className="grid h-11 w-11 place-items-center rounded-lg hover:bg-slate-100"><X className="h-5 w-5" /></button>
        </div>
        <form onSubmit={save} className="space-y-3">
          {issue && <p role="alert" className="text-sm text-military-red">{issue}</p>}
          <label className="grid gap-1 text-sm font-medium">Название темы<input autoFocus name="title" required maxLength={255} className={field} /></label>
          <div className="grid gap-1 text-sm font-medium">
            <label htmlFor="lesson-section">Раздел</label>
            <select id="lesson-section" name="sectionId" className={field}>
              <option value="">Темы дисциплины</option>
              {sections.map((section) => <option key={section.id} value={section.id}>{section.title}</option>)}
            </select>
          </div>
          <label className="grid gap-1 text-sm font-medium">Описание<textarea name="description" rows={3} maxLength={12000} className={field} /></label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="grid gap-1 text-sm font-medium">Преподаватель<input name="instructor" defaultValue={instructorName} maxLength={128} className={field} /></label>
            <label className="grid gap-1 text-sm font-medium">Академические часы<input name="hours" type="number" defaultValue={4} min={1} max={500} required className={field} /></label>
          </div>
          <div className="grid gap-1 text-sm font-medium">
            <label htmlFor="lesson-access">Доступ</label>
            <select id="lesson-access" value={status} onChange={(event) => setStatus(event.target.value as typeof status)} className={field}>
              <option value="published">Опубликовано</option>
              <option value="draft">Черновик</option>
              <option value="scheduled">По расписанию</option>
            </select>
          </div>
          {status === 'scheduled' && <label className="grid gap-1 text-sm font-medium">Дата открытия<input name="scheduledDate" type="date" required className={field} /></label>}
          <button type="submit" disabled={pending} className="min-h-11 rounded-lg bg-military-blue px-4 text-sm font-semibold text-white disabled:opacity-60">{pending ? 'Сохраняем…' : 'Сохранить тему'}</button>
        </form>
      </div>
    </div>
  );
}
