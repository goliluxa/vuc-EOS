import { useEffect, useState } from 'react';
import { BookOpen } from 'lucide-react';
import { errorMessage } from '../../../services/api';
import { gradeService } from '../../../services/gradeService';
import type { ZachetkaRecord } from '../../../types/cadet';

export function CadetZachetkaSection() {
  const [records, setRecords] = useState<ZachetkaRecord[] | null>(null);
  const [activeSemester, setActiveSemester] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const request = new AbortController();
    gradeService.getRecords(request.signal).then((grades) => {
      if (!request.signal.aborted) setRecords(grades);
    }).catch((failure: unknown) => {
      if (!request.signal.aborted) setError(errorMessage(failure));
    });
    return () => request.abort();
  }, [attempt]);

  const semesters = Array.from(new Set(
    records?.flatMap(({ semester }) => semester === null ? [] : [semester]),
  )).sort((a, b) => a - b);
  const visibleRecords = records?.filter(({ semester }) => activeSemester === null || semester === activeSemester);

  return (
    <div className="max-w-5xl mx-auto space-y-5 animate-fade-in pb-12">
      {semesters.length > 0 && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Фильтр по семестру">
          {[null, ...semesters].map((semester) => (
            <button
              key={semester ?? 'all'}
              type="button"
              aria-pressed={activeSemester === semester}
              onClick={() => setActiveSemester(semester)}
              className={`min-h-11 px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                activeSemester === semester
                  ? 'bg-military-blue text-white border-military-blue'
                  : 'bg-white text-slate-600 border-surface-border hover:bg-slate-50'
              }`}
            >
              {semester === null ? 'Все семестры' : `${semester} семестр`}
            </button>
          ))}
        </div>
      )}

      <section className="bg-white border border-surface-border rounded-xl shadow-xs overflow-hidden" aria-labelledby="grade-heading">
        <div className="px-5 py-4 border-b border-surface-border flex items-center gap-2">
          <BookOpen className="w-5 h-5 shrink-0 text-military-blue" aria-hidden="true" />
          <h2 id="grade-heading" className="text-sm sm:text-base font-bold text-navy-deep">Зачётная ведомость</h2>
        </div>

        {error ? (
          <div className="px-5 py-8 text-center text-sm text-slate-600">
            <p role="alert">{error}</p>
            <button
              type="button"
              onClick={() => {
                setError('');
                setAttempt((previous) => previous + 1);
              }}
              className="min-h-11 mt-2 px-4 rounded-lg border border-surface-border font-semibold text-military-blue hover:bg-slate-50"
            >
              Повторить
            </button>
          </div>
        ) : !visibleRecords?.length ? (
          <p role="status" className="px-5 py-8 text-center text-sm text-slate-600">
            {records === null ? 'Загрузка оценок…' : 'Оценки пока не внесены'}
          </p>
        ) : (
          <table className="w-full table-fixed text-left text-xs sm:text-sm">
            <thead className="bg-slate-50 border-b border-surface-border text-slate-600">
              <tr>
                <th scope="col" className="px-3 sm:px-5 py-3">Дисциплина</th>
                <th scope="col" className="w-16 px-1 py-3 text-center sm:w-24">Семестр</th>
                <th scope="col" className="w-28 px-2 py-3 sm:w-44 sm:px-5">Оценка</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-border">
              {visibleRecords.map(({ id, subject, semester, grade_val }) => (
                <tr key={id} className="hover:bg-slate-50/70 transition-colors">
                  <th scope="row" className="px-3 sm:px-5 py-3 font-semibold text-navy-deep [overflow-wrap:anywhere]">{subject}</th>
                  <td className="px-1 py-3 text-center text-slate-600 [overflow-wrap:anywhere]">{semester ?? '—'}</td>
                  <td className="px-2 sm:px-5 py-3">
                    <span className="inline-block max-w-full rounded border border-blue-200 bg-blue-50 px-2 py-0.5 font-semibold text-military-blue [overflow-wrap:anywhere]">
                      {grade_val}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
