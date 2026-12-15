import { MapPin, Pencil, User } from 'lucide-react';
import { ScheduleEntry } from '../../../services/scheduleService';

export function CadetSessionRow({ entry, onEdit }: { entry: ScheduleEntry; onEdit?: () => void }) {
  return (
    <li className="grid gap-2 border-t border-surface-border py-3 sm:grid-cols-[7rem_minmax(0,1fr)_auto] sm:items-start sm:gap-4">
      <div className="w-fit whitespace-nowrap rounded-md bg-[#e8eee8] px-2 py-1 text-sm font-bold tabular-nums text-navy-brand">
        <time dateTime={entry.starts_at}>{entry.starts_at}</time>–<time dateTime={entry.ends_at}>{entry.ends_at}</time>
      </div>
      <div className="min-w-0 space-y-1">
        <p className="break-words text-sm font-semibold text-navy-deep">{entry.discipline}</p>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-content-secondary">
          <span className="inline-flex items-center gap-1.5"><User className="h-4 w-4 shrink-0" aria-hidden="true" />{entry.instructor}</span>
          <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />{entry.location}</span>
          {onEdit && <span>{[entry.study_group, entry.platoon].filter(Boolean).join(' · ')}</span>}
        </div>
      </div>
      {onEdit && <button type="button" onClick={onEdit} aria-label={`Изменить занятие «${entry.discipline}»`} className="inline-flex min-h-11 w-fit items-center gap-1.5 rounded-lg px-2 text-sm font-medium text-military-blue hover:bg-blue-50"><Pencil className="h-4 w-4" aria-hidden="true" /> Изменить</button>}
    </li>
  );
}
