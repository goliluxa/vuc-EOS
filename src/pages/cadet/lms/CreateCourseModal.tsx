import { FormEvent, useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { CourseInput } from '../../../services/courseService';
import { errorMessage } from '../../../services/api';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onCreateCourse: (data: CourseInput) => Promise<void>;
  defaultInstructor?: string;
  course?: CourseInput;
}
const field = 'min-h-11 w-full rounded-lg border border-surface-border px-3 py-2 text-sm text-content-primary';

function CourseSettings({ onClose, onCreateCourse, defaultInstructor, course }: Omit<Props, 'isOpen'>) {
  const dialog = useRef<HTMLDialogElement>(null);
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
    const values = new FormData(event.currentTarget);
    const value = (name: string) => String(values.get(name) ?? '').trim();
    setPending(true);
    setIssue('');
    try {
      await onCreateCourse({
        code: value('code'), title: value('title'), department: value('department'),
        instructor: value('instructor'), totalHours: Number(value('totalHours')), description: value('description'),
      });
      close();
    } catch (error) {
      setIssue(errorMessage(error));
    } finally {
      setPending(false);
    }
  };

  return (
    <dialog ref={dialog} onCancel={(event) => { event.preventDefault(); if (!pending) close(); }} aria-labelledby="course-settings-title" className="fixed inset-0 m-auto max-h-[90vh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-xl border border-surface-border bg-white p-4 shadow-xl backdrop:bg-navy-deep/60 sm:p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 id="course-settings-title" className="font-bold text-navy-deep">{course ? 'Настройки дисциплины' : 'Новая дисциплина'}</h2>
        <button type="button" aria-label="Закрыть" disabled={pending} onClick={close} className="grid h-11 w-11 place-items-center rounded-lg hover:bg-slate-100"><X className="h-5 w-5" /></button>
      </div>
      <form onSubmit={save} className="space-y-3">
        <fieldset disabled={pending} className="grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1 text-sm font-medium sm:col-span-2">Название дисциплины<input className={field} name="title" defaultValue={course?.title} maxLength={255} required autoFocus /></label>
          <label className="grid gap-1 text-sm font-medium">Шифр<input className={field} name="code" defaultValue={course?.code} maxLength={32} required /></label>
          <label className="grid gap-1 text-sm font-medium">Академические часы<input className={field} name="totalHours" type="number" defaultValue={course?.totalHours ?? 72} min={1} max={10000} required /></label>
          <label className="grid gap-1 text-sm font-medium">Подразделение<input className={field} name="department" defaultValue={course?.department ?? 'Военная подготовка'} maxLength={128} /></label>
          <label className="grid gap-1 text-sm font-medium">Преподаватель<input className={field} name="instructor" defaultValue={course?.instructor ?? defaultInstructor} maxLength={128} /></label>
          <div className="grid gap-1 text-sm font-medium sm:col-span-2">
            <label htmlFor="course-description">Описание</label>
            <textarea id="course-description" className={field} name="description" rows={3} defaultValue={course?.description} maxLength={12000} />
          </div>
        </fieldset>
        {issue && <p role="alert" className="text-sm text-military-red">{issue}</p>}
        <button type="submit" disabled={pending} className="min-h-11 rounded-lg bg-military-blue px-4 text-sm font-semibold text-white disabled:opacity-60">{pending ? 'Сохраняем…' : course ? 'Сохранить настройки' : 'Создать дисциплину'}</button>
      </form>
    </dialog>
  );
}

export function CreateCourseModal({ isOpen, ...props }: Props) {
  return isOpen ? <CourseSettings {...props} /> : null;
}
