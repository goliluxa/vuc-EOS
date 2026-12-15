import { useEffect, useState } from 'react';
import { CalendarDays, Clock, MapPin } from 'lucide-react';
import { apiRequest, errorMessage } from '../../../services/api';

interface StaffEvent {
  id: string;
  title: string;
  type: string;
  date: string;
  time: string;
  location: string;
  uniform: string;
  officer: string;
  description: string;
  status: string;
}

export function CadetEventsSection() {
  const [events, setEvents] = useState<StaffEvent[] | null>(null);
  const [type, setType] = useState('');
  const [issue, setIssue] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    apiRequest<StaffEvent[]>('/events', { signal: controller.signal }).then(setEvents).catch((error: unknown) => {
      if (!controller.signal.aborted) setIssue(errorMessage(error));
    });
    return () => controller.abort();
  }, [attempt]);

  const types = Array.from(new Set(events?.map(event => event.type).filter(Boolean) ?? []));
  const visible = events?.filter(event => !type || event.type === type) ?? [];

  return (
    <section className="portal-paper space-y-4 p-4 sm:p-6" aria-labelledby="events-heading">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="events-heading" className="flex items-center gap-3 text-lg font-bold tracking-tight text-navy-deep sm:text-xl"><span className="portal-icon"><CalendarDays size={21} aria-hidden="true" /></span> Календарь мероприятий</h2>
        {!!types.length && <select aria-label="Тип мероприятия" value={type} onChange={(event) => setType(event.target.value)} className="min-h-11 rounded-lg border border-surface-border bg-white px-3 text-sm">
          <option value="">Все типы</option>{types.map(option => <option value={option} key={option}>{option}</option>)}
        </select>}
      </div>
      {issue && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-military-red">{issue} <button type="button" className="underline" onClick={() => { setIssue(''); setAttempt(value => value + 1); }}>Повторить</button></p>}
      {!issue && events === null && <p role="status" className="text-sm text-content-secondary">Загружаем мероприятия…</p>}
      {events?.length === 0 && <p className="rounded-xl border border-dashed border-surface-border p-5 text-sm text-content-secondary">Запланированных мероприятий пока нет.</p>}
      {!!visible.length && <ul className="grid gap-3 md:grid-cols-2">
        {visible.map(event => <li key={event.id} className="min-w-0 space-y-2 rounded-xl border border-surface-border p-4">
          <p className="text-xs font-semibold text-navy-brand">{[event.type, event.status].filter(Boolean).join(' · ')}</p>
          <h3 className="break-words font-bold text-navy-deep">{event.title}</h3>
          <p className="flex items-center gap-2 text-sm text-content-secondary"><Clock size={16} className="shrink-0" aria-hidden="true" />{[event.date, event.time].filter(Boolean).join(' · ')}</p>
          {event.location && <p className="flex items-center gap-2 text-sm text-content-secondary"><MapPin size={16} className="shrink-0" aria-hidden="true" />{event.location}</p>}
          {event.officer && <p className="break-words text-sm text-content-secondary">Ответственный: {event.officer}</p>}
          {event.uniform && <p className="break-words text-sm text-content-secondary">Форма одежды: {event.uniform}</p>}
          {event.description && <p className="whitespace-pre-wrap break-words text-sm text-content-secondary">{event.description}</p>}
        </li>)}
      </ul>}
    </section>
  );
}
