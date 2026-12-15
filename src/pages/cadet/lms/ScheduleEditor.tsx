import { FormEvent, useState } from 'react';
import { errorMessage } from '../../../services/api';
import { ScheduleAudiences, ScheduleEntry, scheduleService } from '../../../services/scheduleService';

const field = 'min-h-11 w-full rounded-lg border border-surface-border px-3 py-2 text-sm text-content-primary';

interface Props {
  entry?: ScheduleEntry;
  day: string;
  audiences?: ScheduleAudiences;
  onClose: () => void;
  onSaved: (day: string, notice: string) => void;
}

export function ScheduleEditor({ entry, day, audiences, onClose, onSaved }: Props) {
  const [pending, setPending] = useState(false);
  const [issue, setIssue] = useState('');
  const [confirmCancel, setConfirmCancel] = useState(false);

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
    setPending(true);
    setIssue('');
    try {
      await scheduleService.save(values, weeks, entry?.id);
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
      onSaved(entry.day, 'Занятие отменено.');
    } catch (error) {
      setIssue(errorMessage(error));
    } finally {
      setPending(false);
    }
  };

  return (
    <form onSubmit={save} className="space-y-3 rounded-xl border border-blue-100 bg-slate-50 p-3 sm:p-4">
      <h3 className="font-bold text-navy-deep">{entry ? 'Изменить занятие' : 'Новое занятие'}</h3>
      <fieldset disabled={pending} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <label className="grid gap-1 text-sm font-medium">Дата<input className={field} name="day" type="date" defaultValue={entry?.day ?? day} required /></label>
        <label className="grid gap-1 text-sm font-medium">Начало<input className={field} name="starts_at" type="time" defaultValue={entry?.starts_at} required /></label>
        <label className="grid gap-1 text-sm font-medium">Окончание<input className={field} name="ends_at" type="time" defaultValue={entry?.ends_at} required /></label>
        <label className="grid gap-1 text-sm font-medium">Дисциплина<input className={field} name="discipline" defaultValue={entry?.discipline} required maxLength={255} /></label>
        <label className="grid gap-1 text-sm font-medium">Преподаватель<input className={field} name="instructor" defaultValue={entry?.instructor} required maxLength={128} /></label>
        <label className="grid gap-1 text-sm font-medium">Аудитория или место<input className={field} name="location" defaultValue={entry?.location} required maxLength={255} /></label>
        <label className="grid gap-1 text-sm font-medium">Учебная группа<input className={field} name="study_group" list="schedule-groups" defaultValue={entry?.study_group} maxLength={128} /></label>
        <label className="grid gap-1 text-sm font-medium">Учебный взвод<input className={field} name="platoon" list="schedule-platoons" defaultValue={entry?.platoon} maxLength={128} /></label>
        {!entry && <label className="grid gap-1 text-sm font-medium">Число недель<input className={field} name="weeks" type="number" min={1} max={52} defaultValue={1} required /></label>}
      </fieldset>
      <datalist id="schedule-groups">{audiences?.study_groups.map(group => <option key={group} value={group} />)}</datalist>
      <datalist id="schedule-platoons">{audiences?.platoons.map(platoon => <option key={platoon} value={platoon} />)}</datalist>
      <p className="text-sm text-content-secondary">Укажите группу или взвод. Если заполнены оба поля, занятие увидят курсанты с обоими назначениями.{!entry && ' Повтор добавляет занятие в тот же день недели и время.'}</p>
      {issue && <p role="alert" className="text-sm text-military-red">{issue}</p>}
      <div className="flex flex-wrap gap-2">
        <button type="submit" disabled={pending} className="min-h-11 rounded-lg bg-military-blue px-4 text-sm font-semibold text-white disabled:opacity-60">{pending ? 'Сохраняем…' : 'Сохранить занятие'}</button>
        <button type="button" disabled={pending} onClick={onClose} className="min-h-11 rounded-lg px-3 text-sm text-navy-deep">Закрыть</button>
        {entry && <button type="button" disabled={pending} onClick={() => confirmCancel ? void cancel() : setConfirmCancel(true)} className="min-h-11 rounded-lg px-3 text-sm text-military-red">{confirmCancel ? 'Подтвердить отмену занятия' : 'Отменить занятие'}</button>}
      </div>
    </form>
  );
}
