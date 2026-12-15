import { FormEvent, useEffect, useRef, useState } from 'react';
import { CalendarRange, X } from 'lucide-react';
import { errorMessage } from '../../../services/api';
import { ScheduleAudiences, ScheduleEntry, scheduleService, shiftDay } from '../../../services/scheduleService';

const field = 'min-h-11 w-full rounded-lg border border-surface-border px-3 py-2 text-sm text-content-primary';
const dateBounds = { min: '2000-01-01', max: '2099-12-31' };
const repeatDate = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

interface Props {
  entry?: ScheduleEntry;
  day: string;
  audiences?: ScheduleAudiences;
  onClose: () => void;
  onSaved: (day: string, notice: string) => void;
}

export function ScheduleEditor({ entry, day, audiences, onClose, onSaved }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [pending, setPending] = useState(false);
  const [issue, setIssue] = useState('');
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [selectedDay, setSelectedDay] = useState(entry?.day ?? day);
  const [repeat, setRepeat] = useState('1');
  const [discipline, setDiscipline] = useState(entry?.discipline ?? '');
  const [instructor, setInstructor] = useState(entry?.instructor ?? '');
  const disciplines = audiences?.disciplines ?? [];
  const titles = [...new Set(disciplines.map(item => item.title))];
  const instructors = disciplines.filter(item => item.title === discipline).map(item => item.instructor);
  const suggestedInstructor = instructors.length === 1 ? instructors[0] : '';
  const count = Number(repeat);
  const lastDay = !entry && selectedDay >= dateBounds.min && selectedDay <= dateBounds.max
    && Number.isInteger(count) && count > 1 && count <= 52
    ? shiftDay(selectedDay, (count - 1) * 7) : '';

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
    const form = new FormData(event.currentTarget);
    const value = (name: string) => String(form.get(name) ?? '').trim();
    const values = {
      day: value('day'), starts_at: value('starts_at'), ends_at: value('ends_at'),
      discipline: value('discipline'), instructor: value('instructor'), location: value('location'),
      study_group: value('study_group'), platoon: value('platoon'),
    };
    const weeks = entry ? 1 : Number(form.get('weeks'));
    if (values.starts_at >= values.ends_at) {
      setIssue('Время окончания должно быть позже начала.');
      return;
    }
    if (!values.study_group && !values.platoon) {
      setIssue('Укажите учебную группу или взвод.');
      return;
    }
    setIssue('');
    setPending(true);
    try {
      await scheduleService.save(values, weeks, entry?.id);
      dialog.current?.close();
      onSaved(values.day, weeks === 1 ? 'Занятие сохранено.' : `Расписание сохранено на ${weeks} нед.`);
    } catch (error) {
      setIssue(errorMessage(error));
    } finally {
      setPending(false);
    }
  };

  const cancel = async () => {
    if (!entry || pending) return;
    setPending(true);
    setIssue('');
    try {
      await scheduleService.cancel(entry.id);
      dialog.current?.close();
      onSaved(entry.day, 'Занятие отменено.');
    } catch (error) {
      setIssue(errorMessage(error));
    } finally {
      setPending(false);
    }
  };

  return (
    <dialog
      ref={dialog}
      aria-labelledby="schedule-editor-title"
      className="max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-2xl overflow-hidden rounded-2xl border border-surface-border bg-white p-0 shadow-xl backdrop:bg-navy-deep/60"
      onCancel={event => {
        event.preventDefault();
        if (!pending) close();
      }}
    >
      <form onSubmit={save} className="flex max-h-[calc(100dvh-2rem-2px)] flex-col">
        <header className="flex shrink-0 items-center justify-between gap-3 border-b border-surface-border px-4 py-3 sm:px-5">
          <div className="flex items-center gap-3">
            <span className="portal-icon"><CalendarRange size={19} aria-hidden="true" /></span>
            <div>
              <h3 id="schedule-editor-title" className="text-lg font-bold text-navy-deep">{entry ? 'Изменить занятие' : 'Новое занятие'}</h3>
              <p className="text-sm text-content-secondary">Московское время</p>
            </div>
          </div>
          <button type="button" aria-label="Закрыть" disabled={pending} onClick={close} className="grid h-11 w-11 shrink-0 place-items-center rounded-lg hover:bg-slate-100"><X size={20} aria-hidden="true" /></button>
        </header>
        <div className="min-h-0 space-y-4 overflow-y-auto p-4 sm:p-5">
          <fieldset disabled={pending} className="grid grid-cols-2 gap-3 sm:grid-cols-6">
            <label className="col-span-2 grid min-w-0 gap-1 text-sm font-medium">Дата<input autoFocus className={field} name="day" type="date" {...dateBounds} value={selectedDay} onChange={event => setSelectedDay(event.target.value)} required /></label>
            <label className="grid min-w-0 gap-1 text-sm font-medium sm:col-span-2">Начало<input className={field} name="starts_at" type="time" defaultValue={entry?.starts_at} required /></label>
            <label className="grid min-w-0 gap-1 text-sm font-medium sm:col-span-2">Окончание<input className={field} name="ends_at" type="time" defaultValue={entry?.ends_at} required /></label>
            <label className="col-span-2 grid content-start gap-1 text-sm font-medium sm:col-span-3">Дисциплина<input className={field} name="discipline" list="schedule-disciplines" value={discipline} onChange={event => setDiscipline(event.target.value)} required maxLength={255} /></label>
            <div className="col-span-2 grid gap-1 sm:col-span-3">
              <label className="grid gap-1 text-sm font-medium">Преподаватель<input className={field} name="instructor" value={instructor} onChange={event => setInstructor(event.target.value)} required maxLength={128} /></label>
              {suggestedInstructor && suggestedInstructor !== instructor && (
                <button type="button" onClick={() => setInstructor(suggestedInstructor)} className="min-h-11 w-fit text-left text-sm font-medium text-navy-brand underline">
                  Из каталога · {suggestedInstructor}
                </button>
              )}
            </div>
            <label className="col-span-2 grid gap-1 text-sm font-medium sm:col-span-6">Аудитория или место<input className={field} name="location" defaultValue={entry?.location} required maxLength={255} /></label>
            <label className="grid min-w-0 gap-1 text-sm font-medium sm:col-span-3">Учебная группа<input className={field} name="study_group" list="schedule-groups" defaultValue={entry?.study_group} maxLength={128} /></label>
            <label className="grid min-w-0 gap-1 text-sm font-medium sm:col-span-3">Учебный взвод<input className={field} name="platoon" list="schedule-platoons" defaultValue={entry?.platoon} maxLength={128} /></label>
          </fieldset>
          <datalist id="schedule-disciplines">{titles.map(title => <option key={title} value={title} />)}</datalist>
          <datalist id="schedule-groups">{audiences?.study_groups.map(group => <option key={group} value={group} />)}</datalist>
          <datalist id="schedule-platoons">{audiences?.platoons.map(platoon => <option key={platoon} value={platoon} />)}</datalist>
          <p className="text-sm text-content-secondary">Укажите группу или взвод. Если заполнены оба поля, занятие увидят курсанты с обоими назначениями.</p>
          {!entry && (
            <div className="flex flex-wrap items-end gap-x-4 gap-y-2 rounded-xl bg-surface-bg p-3">
              <label className="grid gap-1 text-sm font-medium">Число недель<input className={`${field} w-28 bg-white`} name="weeks" type="number" min={1} max={52} value={repeat} disabled={pending} onChange={event => setRepeat(event.target.value)} required /></label>
              <p role="status" className="min-w-0 flex-1 basis-48 text-sm text-content-secondary">
                {lastDay ? `Раз в неделю до ${repeatDate.format(new Date(lastDay + 'T00:00:00Z'))} включительно.` : 'Одно занятие в выбранную дату.'}
              </p>
            </div>
          )}
        </div>
        <footer className="shrink-0 space-y-2 border-t border-surface-border px-4 py-3 sm:px-5">
          {issue && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-military-red">{issue}</p>}
          <div className="flex flex-wrap gap-2">
            <button type="submit" disabled={pending} className="portal-button portal-primary disabled:opacity-60">{pending ? 'Сохраняем…' : 'Сохранить занятие'}</button>
            <button type="button" disabled={pending} onClick={close} className="portal-button portal-secondary">Закрыть</button>
            {entry && <button type="button" disabled={pending} onClick={() => confirmCancel ? void cancel() : setConfirmCancel(true)} className="min-h-11 rounded-lg px-3 text-sm font-semibold text-military-red">{confirmCancel ? 'Подтвердить отмену занятия' : 'Отменить занятие'}</button>}
          </div>
        </footer>
      </form>
    </dialog>
  );
}
