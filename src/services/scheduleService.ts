import { apiRequest } from './api';

export interface ScheduleInput {
  day: string;
  starts_at: string;
  ends_at: string;
  discipline: string;
  instructor: string;
  location: string;
  study_group: string;
  platoon: string;
}

export type ScheduleEntry = ScheduleInput & { id: string };
export interface ScheduleAudiences {
  study_groups: string[];
  platoons: string[];
  disciplines?: { title: string; instructor: string }[];
}

const moscowDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Moscow' });

export function todayInMoscow() {
  return moscowDate.format(new Date());
}

export function shiftDay(day: string, days: number) {
  const value = new Date(day + 'T00:00:00Z');
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0, 10);
}

export function monday(day = todayInMoscow()) {
  const weekday = new Date(day + 'T00:00:00Z').getUTCDay();
  return shiftDay(day, -((weekday + 6) % 7));
}

export const scheduleService = {
  list(start: string, signal?: AbortSignal) {
    return apiRequest<ScheduleEntry[]>(`/schedule?start=${start}&end=${shiftDay(start, 6)}`, { signal });
  },
  audiences(signal?: AbortSignal) {
    return apiRequest<ScheduleAudiences>('/schedule/audiences', { signal });
  },
  async save(entry: ScheduleInput, weeks: number, id?: string) {
    if (id) {
      await apiRequest<ScheduleEntry>(`/schedule/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(entry) });
    } else {
      await apiRequest<ScheduleEntry[]>('/schedule', { method: 'POST', body: JSON.stringify({ ...entry, weeks }) });
    }
  },
  cancel(id: string) {
    return apiRequest<void>(`/schedule/${encodeURIComponent(id)}`, { method: 'DELETE' });
  },
};
