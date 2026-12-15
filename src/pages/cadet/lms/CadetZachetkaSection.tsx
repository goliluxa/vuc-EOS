import { useEffect, useState } from 'react';
import { Award } from 'lucide-react';
import { apiRequest, errorMessage } from '../../../services/api';

interface CadetGrade {
  id: string;
  subject: string;
  grade_val: string;
  semester: number | null;
}

export function CadetZachetkaSection() {
  const [records, setRecords] = useState<CadetGrade[] | null>(null);
  const [filter, setFilter] = useState('all');
  const [issue, setIssue] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    apiRequest<CadetGrade[]>('/grades/me', { signal: controller.signal }).then(setRecords).catch((error: unknown) => {
      if (!controller.signal.aborted) setIssue(errorMessage(error));
    });
    return () => controller.abort();
  }, [attempt]);

  const semesters = Array.from(new Set(records?.flatMap(record => record.semester === null ? [] : [record.semester]) ?? []));
  const shown = records?.filter(record => filter === 'all' || String(record.semester) === filter) ?? [];

  return (
    <section aria-labelledby="grades-heading" className="portal-paper space-y-4 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="grades-heading" className="flex items-center gap-3 text-lg font-bold tracking-tight text-navy-deep sm:text-xl"><span className="portal-icon"><Award size={22} aria-hidden="true" /></span> Зачётная книжка</h2>
        {semesters.length > 0 && <select aria-label="Семестр" value={filter} onChange={(event) => setFilter(event.target.value)} className="min-h-11 rounded-lg border border-surface-border bg-white px-3 text-sm text-navy-deep">
          <option value="all">Все семестры</option>
          {semesters.map(semester => <option key={semester} value={semester}>{semester} семестр</option>)}
        </select>}
      </div>
      {issue && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-military-red">{issue} <button type="button" className="underline" onClick={() => { setIssue(''); setAttempt(value => value + 1); }}>Повторить</button></p>}
      {!issue && records === null && <p role="status" className="text-sm text-content-secondary">Загружаем зачётную книжку…</p>}
      {records?.length === 0 && <p className="rounded-xl border border-dashed border-surface-border p-5 text-sm text-content-secondary">Оценок пока нет.</p>}
      {shown.length > 0 && <div className="overflow-x-auto" role="region" aria-label="Результаты аттестации" tabIndex={0}>
        <table className="w-full text-left text-sm">
          <thead className="bg-surface-bg text-content-secondary"><tr><th scope="col" className="p-3">Дисциплина</th><th scope="col" className="p-3">Семестр</th><th scope="col" className="p-3">Оценка</th></tr></thead>
          <tbody>{shown.map(record => <tr key={record.id} className="border-t border-surface-border">
            <th scope="row" className="break-words p-3 font-semibold text-navy-deep">{record.subject}</th>
            <td className="p-3 tabular-nums">{record.semester ?? '—'}</td>
            <td className="p-3 font-semibold text-navy-brand">{record.grade_val}</td>
          </tr>)}</tbody>
        </table>
      </div>}
    </section>
  );
}
