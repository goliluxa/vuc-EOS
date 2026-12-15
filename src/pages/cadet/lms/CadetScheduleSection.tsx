import { useEffect, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { errorMessage } from '../../../services/api';
import { monday, ScheduleAudiences, ScheduleEntry, scheduleService, shiftDay, todayInMoscow } from '../../../services/scheduleService';
import { CadetSessionRow } from './CadetSessionRow';
import { ScheduleEditor } from './ScheduleEditor';

const weekDate = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', timeZone: 'UTC' });
const headingDate = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', weekday: 'long', timeZone: 'UTC' });
const toDate = (day: string) => new Date(day + 'T00:00:00Z');

export function CadetScheduleSection({ canEdit }: { canEdit: boolean }) {
  const [week, setWeek] = useState(monday);
  const [entries, setEntries] = useState<ScheduleEntry[] | null>(null);
  const [audiences, setAudiences] = useState<ScheduleAudiences>();
  const [issue, setIssue] = useState('');
  const [version, setVersion] = useState(0);
  const [editor, setEditor] = useState<ScheduleEntry | 'new' | null>(null);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    scheduleService.list(week, controller.signal).then(setEntries).catch((error: unknown) => {
      if (!controller.signal.aborted) setIssue(errorMessage(error));
    });
    return () => controller.abort();
  }, [week, version]);

  useEffect(() => {
    if (!canEdit) return;
    const controller = new AbortController();
    scheduleService.audiences(controller.signal).then(setAudiences).catch(() => {
      // Suggestions are optional. The fields also accept values for new groups.
    });
    return () => controller.abort();
  }, [canEdit]);

  const changeWeek = (day: string) => {
    if (day === week) return;
    setIssue('');
    setEntries(null);
    setWeek(day);
  };
  const saved = (day: string, message: string) => {
    setEditor(null);
    setIssue('');
    setNotice(message);
    setEntries(null);
    setWeek(monday(day));
    setVersion(value => value + 1);
  };
  const days = Array.from(new Set(entries?.map(entry => entry.day) ?? []));
  const firstDay = monday() === week ? todayInMoscow() : week;

  return (
    <section aria-labelledby="schedule-title" className="portal-paper space-y-4 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="portal-icon"><CalendarDays size={21} aria-hidden="true" /></span>
          <div>
            <h2 id="schedule-title" className="text-lg font-bold tracking-tight text-navy-deep sm:text-xl">Расписание занятий</h2>
            <p className="text-sm text-content-secondary">Московское время</p>
          </div>
        </div>
        {canEdit && <button type="button" onClick={() => { setNotice(''); setEditor('new'); }} className="portal-button portal-primary"><Plus size={17} aria-hidden="true" /> Добавить занятие</button>}
      </div>
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-surface-border bg-surface-bg p-2.5">
        <button type="button" aria-label="Предыдущая неделя" onClick={() => changeWeek(shiftDay(week, -7))} className="grid h-11 w-11 place-items-center rounded-lg border border-surface-border text-military-blue"><ChevronLeft className="h-5 w-5" /></button>
        <span aria-live="polite" className="text-sm font-semibold tabular-nums text-navy-deep">{weekDate.formatRange(toDate(week), toDate(shiftDay(week, 6)))}</span>
        <button type="button" aria-label="Следующая неделя" onClick={() => changeWeek(shiftDay(week, 7))} className="grid h-11 w-11 place-items-center rounded-lg border border-surface-border text-military-blue"><ChevronRight className="h-5 w-5" /></button>
        <button type="button" onClick={() => changeWeek(monday())} className="min-h-11 rounded-lg px-2 text-sm font-medium text-military-blue hover:bg-white">Текущая неделя</button>
        <form className="flex flex-wrap gap-2 sm:ml-auto" onSubmit={(event) => {
          event.preventDefault();
          const date = new FormData(event.currentTarget).get('week');
          if (typeof date === 'string' && date) changeWeek(monday(date));
        }}>
          <input key={week} aria-label="Дата в нужной неделе" name="week" type="date" min="1900-01-01" max="2099-12-31" required defaultValue={week} className="min-h-11 min-w-0 rounded-lg border border-surface-border bg-white px-2 text-sm text-navy-deep" />
          <button type="submit" className="portal-button portal-secondary px-3">К неделе</button>
        </form>
      </div>
      {editor && <ScheduleEditor key={editor === 'new' ? 'new' : editor.id} entry={editor === 'new' ? undefined : editor} day={firstDay} audiences={audiences} onClose={() => setEditor(null)} onSaved={saved} />}
      {notice && <p role="status" className="text-sm text-emerald-700">{notice}</p>}
      {issue && <p role="alert" className="text-sm text-military-red">{issue} <button type="button" className="underline" onClick={() => { setIssue(''); setVersion(value => value + 1); }}>Повторить</button></p>}
      {!issue && entries === null && <p role="status" className="text-sm text-content-secondary">Загружаем расписание…</p>}
      {entries?.length === 0 && <p className="rounded-xl border border-dashed border-surface-border p-5 text-sm text-content-secondary">На этой неделе занятий нет.</p>}
      {days.map(day => (
        <section key={day}>
          <h3 className="mb-2 text-sm font-bold text-navy-deep"><time dateTime={day}>{headingDate.format(toDate(day))}</time></h3>
          <ul>{entries?.filter(entry => entry.day === day).map(entry => <CadetSessionRow key={entry.id} entry={entry} onEdit={canEdit ? () => { setNotice(''); setEditor(entry); } : undefined} />)}</ul>
        </section>
      ))}
    </section>
  );
}
