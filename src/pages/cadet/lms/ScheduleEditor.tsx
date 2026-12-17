import { FormEvent, useState } from 'react';
import { errorMessage } from '../../../services/api';
import { ScheduleAudiences, ScheduleEntry, scheduleService, shiftDay } from '../../../services/scheduleService';

const field = 'min-h-11 min-w-0 w-full rounded-lg border border-surface-border px-3 py-2 text-sm text-content-primary';
const minDay = '2000-01-01';
const maxDay = '2099-12-31';
const maxWeeks = 52;
const repeatDate = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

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
  const [selectedDay, setSelectedDay] = useState(entry?.day ?? day);
  const [weeks, setWeeks] = useState(1);
  const [discipline, setDiscipline] = useState(entry?.discipline ?? '');
  const [instructor, setInstructor] = useState(entry?.instructor ?? '');
  const disciplines = audiences?.disciplines ?? [];
  const titles = Array.from(new Set(disciplines.map(item => item.title)));
  const instructors = Array.from(new Set(disciplines
    .filter(item => item.title === discipline.trim() && item.instructor.trim())
    .map(item => item.instructor)));
  const singleInstructor = instructors.length === 1 ? instructors[0] : undefined;
  const lastDay = !entry && selectedDay >= minDay && selectedDay <= maxDay
    && Number.isInteger(weeks) && weeks > 1 && weeks <= maxWeeks
    ? shiftDay(selectedDay, (weeks - 1) * 7) : '';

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
    if (values.starts_at >= values.ends_at) {
      setIssue('Время окончания должно быть позже начала.');
      return;
    }
    if (!values.study_group && !values.platoon) {
      setIssue('Укажите учебную группу или взвод.');
      return;
    }
    if (lastDay > maxDay) {
      setIssue('Последний повтор должен быть не позже 2099 года.');
      return;
    }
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
      <fieldset disabled={pending} className="grid min-w-0 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <label className="grid gap-1 text-sm font-medium">Дата<input className={field} name="day" type="date" min={minDay} max={maxDay} value={selectedDay} onChange={event => setSelectedDay(event.target.value)} required /></label>
        <label className="grid gap-1 text-sm font-medium">Начало<input className={field} name="starts_at" type="time" defaultValue={entry?.starts_at} required /></label>
        <label className="grid gap-1 text-sm font-medium">Окончание<input className={field} name="ends_at" type="time" defaultValue={entry?.ends_at} required /></label>
        <label className="grid min-w-0 content-start gap-1 text-sm font-medium">Дисциплина<input className={field} name="discipline" list="schedule-disciplines" value={discipline} onChange={event => setDiscipline(event.target.value)} required maxLength={255} /></label>
        <div className="grid min-w-0 gap-1">
          <label className="grid gap-1 text-sm font-medium">Преподаватель<input className={field} name="instructor" list="schedule-instructors" value={instructor} onChange={event => setInstructor(event.target.value)} required maxLength={128} /></label>
          {singleInstructor && singleInstructor !== instructor && (
            <button type="button" className="min-h-11 text-left text-sm font-medium text-military-blue underline [overflow-wrap:anywhere]" onClick={() => setInstructor(singleInstructor)}>
              Подставить из каталога: {singleInstructor}
            </button>
          )}
        </div>
        <label className="grid gap-1 text-sm font-medium">Аудитория или место<input className={field} name="location" defaultValue={entry?.location} required maxLength={255} /></label>
        <label className="grid gap-1 text-sm font-medium">Учебная группа<input className={field} name="study_group" list="schedule-groups" defaultValue={entry?.study_group} maxLength={128} /></label>
        <label className="grid gap-1 text-sm font-medium">Учебный взвод<input className={field} name="platoon" list="schedule-platoons" defaultValue={entry?.platoon} maxLength={128} /></label>
        {!entry && <label className="grid gap-1 text-sm font-medium">Число недель<input className={field} name="weeks" type="number" min={1} max={maxWeeks} defaultValue={1} onChange={event => setWeeks(event.target.valueAsNumber)} required /></label>}
      </fieldset>
      <datalist id="schedule-disciplines">{titles.map(title => <option key={title} value={title} />)}</datalist>
      <datalist id="schedule-instructors">{instructors.map(name => <option key={name} value={name} />)}</datalist>
      <datalist id="schedule-groups">{audiences?.study_groups.map(group => <option key={group} value={group} />)}</datalist>
      <datalist id="schedule-platoons">{audiences?.platoons.map(platoon => <option key={platoon} value={platoon} />)}</datalist>
      <p className="text-sm text-content-secondary">Укажите группу или взвод. Если заполнены оба поля, занятие увидят курсанты с обоими назначениями.</p>
      {!entry && <p role="status" className="text-sm text-content-secondary">
        {lastDay ? `Занятия раз в неделю. Последнее — ${repeatDate.format(new Date(`${lastDay}T00:00:00Z`))}.` : 'Укажите число недель, чтобы повторять занятие в тот же день и время.'}
      </p>}
      {issue && <p role="alert" className="text-sm text-military-red">{issue}</p>}
      <div className="flex flex-wrap gap-2">
        <button type="submit" disabled={pending} className="min-h-11 rounded-lg bg-military-blue px-4 text-sm font-semibold text-white disabled:opacity-60">{pending ? 'Сохраняем…' : 'Сохранить занятие'}</button>
        <button type="button" disabled={pending} onClick={onClose} className="min-h-11 rounded-lg px-3 text-sm text-navy-deep">Закрыть</button>
        {entry && <button type="button" disabled={pending} onClick={() => confirmCancel ? void cancel() : setConfirmCancel(true)} className="min-h-11 rounded-lg px-3 text-sm text-military-red">{confirmCancel ? 'Подтвердить отмену занятия' : 'Отменить занятие'}</button>}
      </div>
    </form>
  );
}
