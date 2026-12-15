import { useEffect, useRef, useState } from 'react';
import { ChevronRight, Download, FileText, Folder, FolderOpen, FolderPlus, Search, Trash2, Upload } from 'lucide-react';
import { errorMessage } from '../../../services/api';
import { ApiStorageFolder, storageService } from '../../../services/storageService';
import { CreateFolderModal } from '../../storage/components/CreateFolderModal';

const formats: Record<string, string[]> = {
  pdf: ['PDF'],
  docs: ['DOCX', 'DOC', 'TXT'],
  media: ['PPTX', 'PPT', 'PNG', 'JPG', 'JPEG'],
};
const iconButton = 'grid min-h-11 min-w-11 place-items-center rounded-lg hover:bg-slate-100';
const formatter = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 1 });

export function CadetStorageSection() {
  const [path, setPath] = useState<ApiStorageFolder[]>([]);
  const folderId = path.at(-1)?.id ?? null;
  const [content, setContent] = useState<Awaited<ReturnType<typeof storageService.getContent>> | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [pending, setPending] = useState(false);
  const [showFolder, setShowFolder] = useState(false);
  const [issue, setIssue] = useState('');
  const [notice, setNotice] = useState('');
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const controller = new AbortController();
    storageService.getContent(folderId, controller.signal).then(setContent).catch((error: unknown) => {
      if (!controller.signal.aborted) setIssue(errorMessage(error));
    }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [folderId, attempt]);

  const refresh = () => {
    setIssue('');
    setLoading(true);
    setAttempt(value => value + 1);
  };

  const go = (nextPath: ApiStorageFolder[]) => {
    if (nextPath.at(-1)?.id === path.at(-1)?.id) return;
    setContent(null);
    setSearch('');
    setNotice('');
    refresh();
    setPath(nextPath);
  };

  const mutate = async (action: () => Promise<unknown>, message: string) => {
    setPending(true);
    setIssue('');
    setNotice('');
    try {
      await action();
      setNotice(message);
      refresh();
    } finally {
      setPending(false);
    }
  };

  const reportFailure = (error: unknown) => setIssue(errorMessage(error));
  const remove = (name: string, action: () => Promise<unknown>) => {
    if (window.confirm(`Удалить «${name}»?`)) void mutate(action, `«${name}» удалён.`).catch(reportFailure);
  };
  const query = search.trim().toLocaleLowerCase('ru');
  const files = content?.files.filter(file => file.original_name.toLocaleLowerCase('ru').includes(query)
    && (filter === 'all' || formats[filter]?.includes(file.extension.toUpperCase()))) ?? [];
  const folders = content?.folders.filter(folder => folder.name.toLocaleLowerCase('ru').includes(query)) ?? [];

  return (
    <section aria-label="Общие файлы и папки" className="portal-paper space-y-4 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-3 text-lg font-bold tracking-tight text-navy-deep"><span className="portal-icon"><FolderOpen size={22} aria-hidden="true" /></span> Общие файлы</h2>
        <div className="flex flex-wrap gap-2">
          <button type="button" disabled={pending || loading} onClick={() => setShowFolder(true)} className="portal-button portal-secondary disabled:opacity-50"><FolderPlus size={18} aria-hidden="true" /> Создать папку</button>
          <button type="button" disabled={pending || loading} onClick={() => fileInput.current?.click()} className="portal-button portal-primary disabled:opacity-50"><Upload size={18} aria-hidden="true" /> Загрузить файл</button>
          <input ref={fileInput} type="file" hidden onChange={(event) => {
            const file = event.currentTarget.files?.[0];
            event.currentTarget.value = '';
            if (file) void mutate(() => storageService.uploadFile(file, folderId), `Файл «${file.name}» загружен.`).catch(reportFailure);
          }} />
        </div>
      </div>
      <div className="flex flex-wrap gap-2 rounded-xl border border-surface-border bg-surface-bg p-2.5">
        <label className="flex min-w-[min(100%,14rem)] flex-1 items-center gap-2 rounded-lg border border-surface-border bg-white px-3 text-content-secondary">
          <Search size={17} className="shrink-0" aria-hidden="true" />
          <span className="sr-only">Поиск в текущей папке</span>
          <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Поиск в текущей папке" className="min-h-11 w-full min-w-0 bg-transparent text-sm" />
        </label>
        <select aria-label="Формат файла" value={filter} onChange={(event) => setFilter(event.target.value)} className="min-h-11 rounded-lg border border-surface-border bg-white px-2 text-sm">
          <option value="all">Все форматы</option><option value="pdf">PDF</option><option value="docs">Документы</option><option value="media">Презентации и изображения</option>
        </select>
      </div>
      <nav aria-label="Путь к папке" className="flex flex-wrap items-center gap-x-1 text-sm text-content-secondary">
        <button type="button" disabled={pending || !path.length} onClick={() => go([])} className="min-h-11 px-2 font-semibold text-navy-deep enabled:hover:underline">Хранилище</button>
        {path.map((folder, index) => <span className="inline-flex min-w-0 items-center gap-1" key={folder.id}><ChevronRight size={15} className="shrink-0" aria-hidden="true" /><button type="button" disabled={pending || index === path.length - 1} aria-current={index === path.length - 1 ? 'location' : undefined} onClick={() => go(path.slice(0, index + 1))} className="min-h-11 break-all px-1 enabled:hover:underline">{folder.name}</button></span>)}
      </nav>
      {pending && <p role="status" className="text-sm text-content-secondary">Сохраняем изменения…</p>}
      {notice && <p role="status" className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">{notice}</p>}
      {issue && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-military-red">{issue} <button type="button" onClick={refresh} className="underline">Обновить список</button></p>}
      {loading && <p role="status" className="text-sm text-content-secondary">Загружаем файлы…</p>}
      {!loading && content && !files.length && !folders.length && <p className="rounded-xl border border-dashed border-surface-border p-6 text-sm text-content-secondary">{query || filter !== 'all' ? 'Подходящие файлы и папки не найдены.' : 'Здесь пока нет файлов и папок.'}</p>}
      {!!(files.length || folders.length) && <ul className="divide-y divide-surface-border rounded-xl border border-surface-border px-3">
        {folders.map(folder => <li key={folder.id} className="flex min-w-0 items-center gap-2">
          <button type="button" disabled={pending} onClick={() => go([...path, folder])} className="flex min-h-14 min-w-0 flex-1 items-center gap-2 px-1 text-left text-sm font-semibold text-navy-brand hover:underline"><Folder size={19} className="shrink-0" aria-hidden="true" /><span className="break-all">{folder.name}</span></button>
          <button type="button" disabled={pending} onClick={() => remove(folder.name, () => storageService.deleteFolder(folder.id))} className={`${iconButton} text-military-red`} aria-label={`Удалить папку «${folder.name}»`}><Trash2 size={17} aria-hidden="true" /></button>
        </li>)}
        {files.map(file => <li key={file.id} className="flex min-w-0 items-center gap-2 py-2">
          <FileText size={19} className="shrink-0 text-navy-brand" aria-hidden="true" />
          <div className="min-w-0 flex-1"><p className="break-all text-sm font-semibold text-navy-deep">{file.original_name}</p><p className="text-xs text-content-secondary">{formatter.format(file.file_size / 1024)} КБ</p></div>
          <a href={storageService.getDownloadUrl(file.id)} className={`${iconButton} text-navy-brand`} aria-label={`Скачать «${file.original_name}»`}><Download size={18} aria-hidden="true" /></a>
          <button type="button" disabled={pending} onClick={() => remove(file.original_name, () => storageService.deleteFile(file.id))} className={`${iconButton} text-military-red`} aria-label={`Удалить файл «${file.original_name}»`}><Trash2 size={17} aria-hidden="true" /></button>
        </li>)}
      </ul>}
      <CreateFolderModal isOpen={showFolder} onClose={() => setShowFolder(false)} onCreate={(name) => mutate(() => storageService.createFolder(name, folderId), `Папка «${name}» создана.`)} />
    </section>
  );
}
