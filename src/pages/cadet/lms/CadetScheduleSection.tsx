import { useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import { scheduleService } from '../../../services/scheduleService';
import { CadetSessionRow, CadetLunchRow } from './CadetSessionRow';

export function CadetScheduleSection({ initialPlatoon }: { initialPlatoon: string }) {
  const allDays = scheduleService.getSemesterSchedule(initialPlatoon);
  const nearest = scheduleService.getNearestUpcomingDay(allDays);
  const [selectedId, setSelectedId] = useState('');
  const index = Math.max(0, allDays.findIndex((day) => day.id === (selectedId || nearest?.id)));
  const day = allDays[index];

  if (!day) {
    return <p className="rounded-xl border border-surface-border bg-white p-5 text-sm text-content-secondary">Для вашей учебной группы или взвода расписание пока не опубликовано.</p>;
  }

  return (
    <section aria-labelledby="schedule-title" className="rounded-xl border border-surface-border bg-white p-4 shadow-card sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-surface-border pb-4">
        <div>
          <p className="mb-1 text-xs font-medium text-content-secondary">Демонстрационное расписание · {day.platoon}</p>
          <h2 id="schedule-title" className="flex items-center gap-2 text-lg font-bold text-navy-deep sm:text-xl">
            <Calendar className="h-5 w-5 shrink-0 text-military-blue" aria-hidden="true" />
            Расписание занятий
          </h2>
        </div>
        <div className="flex max-w-full items-center gap-2">
          <button type="button" aria-label="Предыдущий учебный день" disabled={index === 0} onClick={() => setSelectedId(allDays[index - 1].id)} className="grid h-11 w-11 shrink-0 place-items-center rounded-lg border border-surface-border text-military-blue disabled:opacity-40">
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <select aria-label="Учебный день" className="min-w-0 max-w-full rounded-lg border border-surface-border px-2 py-2.5 text-sm font-medium text-navy-deep" value={day.id} onChange={(event) => setSelectedId(event.target.value)}>
            {allDays.map((option) => <option key={option.id} value={option.id}>{option.date}</option>)}
          </select>
          <button type="button" aria-label="Следующий учебный день" disabled={index === allDays.length - 1} onClick={() => setSelectedId(allDays[index + 1].id)} className="grid h-11 w-11 shrink-0 place-items-center rounded-lg border border-surface-border text-military-blue disabled:opacity-40">
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
      <h3 className="mt-4 text-sm font-semibold text-navy-deep">
        <time dateTime={day.isoDate}>{day.dayOfWeek}, {day.date}</time>
      </h3>
      {day.sessions.map((session, sessionIndex) => (
        <div key={session.id}>
          {sessionIndex === 3 && <CadetLunchRow />}
          <CadetSessionRow session={session} isFirst={sessionIndex === 0} isLast={sessionIndex === day.sessions.length - 1} />
        </div>
      ))}
    </section>
  );
}
