import React, { useState, useEffect, useRef } from 'react';
import { Folder, Download, Search, HardDrive, Upload, FolderPlus, Trash2, ArrowUp, ChevronRight } from 'lucide-react';
import { storageService, ApiStorageFolder, ApiStorageFile } from '../../../services/storageService';
import { errorMessage } from '../../../services/api';
import { CreateFolderModal } from '../../storage/components/CreateFolderModal';

import { useAuth } from '../../../context/AuthContext';

export const CadetStorageSection: React.FC = () => {
  const { user: currentUser } = useAuth();
  const isCadet = currentUser?.role === 'cadet';
  const [folders, setFolders] = useState<ApiStorageFolder[]>([]);
  const [files, setFiles] = useState<ApiStorageFile[]>([]);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);
  const [breadcrumbStack, setBreadcrumbStack] = useState<{ id: string; name: string }[]>([]);
  const [notice, setNotice] = useState<string | null>(null);
  const [isCreateFolderOpen, setIsCreateFolderOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [version, setVersion] = useState(0);
  const [loading, setLoading] = useState(true);
  const [pending, setPending] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [actionError, setActionError] = useState('');

  useEffect(() => {
    const request = new AbortController();
    setLoading(true);
    setLoadError('');
    setActionError('');
    setFolders([]);
    setFiles([]);
    storageService.getContent(currentFolderId, 'SHARED', undefined, request.signal).then(data => {
      if (request.signal.aborted) return;
      setFolders(data.folders);
      setFiles(data.files);
    }).catch((error: unknown) => {
      if (!request.signal.aborted) setLoadError(errorMessage(error));
    }).finally(() => {
      if (!request.signal.aborted) setLoading(false);
    });
    return () => request.abort();
  }, [currentFolderId, version]);

  useEffect(() => {
    if (!notice) return;
    const timeout = window.setTimeout(() => setNotice(null), 3000);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  const refresh = (message: string) => {
    setNotice(message);
    setVersion(previous => previous + 1);
  };

  const handleOpenFolder = (folder: ApiStorageFolder) => {
    setCurrentFolderId(folder.id);
    setBreadcrumbStack((prev) => [...prev, { id: folder.id, name: folder.name }]);
  };

  const handleNavigateToBreadcrumb = (index: number) => {
    if (index === -1) {
      setCurrentFolderId(null);
      setBreadcrumbStack([]);
    } else {
      const target = breadcrumbStack[index];
      setCurrentFolderId(target.id);
      setBreadcrumbStack((prev) => prev.slice(0, index + 1));
    }
  };

  const handleNavigateUp = () => {
    if (breadcrumbStack.length === 0) return;
    if (breadcrumbStack.length === 1) {
      handleNavigateToBreadcrumb(-1);
    } else {
      handleNavigateToBreadcrumb(breadcrumbStack.length - 2);
    }
  };
  const handleCreateFolder = () => {
    setIsCreateFolderOpen(true);
  };

  const handleConfirmCreateFolder = async (folderName: string) => {
    await storageService.createFolder(folderName, currentFolderId);
    refresh(`Папка «${folderName}» создана.`);
  };

  const performAction = async (action: () => Promise<unknown>, success: string) => {
    if (pending) return;
    setPending(true);
    setNotice(null);
    setActionError('');
    try {
      await action();
      refresh(success);
    } catch (error) {
      setActionError(errorMessage(error));
    } finally {
      setPending(false);
    }
  };

  const handleFileUploadChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    event.target.value = '';
    void performAction(() => storageService.uploadFile(file, currentFolderId), `Файл «${file.name}» сохранён.`);
  };

  const handleDeleteFile = (id: string, name: string) => {
    if (window.confirm(`Удалить файл «${name}»?`)) {
      void performAction(() => storageService.deleteFile(id), `Файл «${name}» удалён.`);
    }
  };

  const handleDeleteFolder = (id: string, name: string) => {
    if (window.confirm(`Удалить папку «${name}»?`)) {
      void performAction(() => storageService.deleteFolder(id), `Папка «${name}» удалена.`);
    }
  };

  const filteredFolders = folders.filter((f) =>
    search ? f.name.toLowerCase().includes(search.toLowerCase()) : true
  );
  const filteredFiles = files.filter((f) => {
    const matchesSearch = search ? f.original_name.toLowerCase().includes(search.toLowerCase()) : true;
    if (!matchesSearch) return false;
    if (filterType === 'all') return true;
    if (filterType === 'pdf') return f.extension === 'PDF';
    if (filterType === 'docs') return ['DOCX', 'DOC', 'TXT'].includes(f.extension);
    if (filterType === 'media') return ['PPTX', 'PPT'].includes(f.extension);
    return true;
  });

  return (
    <div className="space-y-4 animate-fade-in pb-12">
      <input
        ref={fileInputRef}
        type="file"
        className="hidden"
        onChange={handleFileUploadChange}
      />
      {pending && <p role="status" className="text-sm text-content-secondary">Выполняем операцию…</p>}
      {actionError && <p role="alert" className="text-sm text-military-red">{actionError}</p>}
      {notice && (
        <div role="status" className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg text-xs font-medium flex items-center justify-between">
          <span className="[overflow-wrap:anywhere]">{notice}</span>
          <button type="button" aria-label="Закрыть уведомление" onClick={() => setNotice(null)} className="text-emerald-600 font-bold">✕</button>
        </div>
      )}

      <div className="bg-white border border-surface-border rounded-xl p-4 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            aria-label="Поиск файлов и папок"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Поиск файлов и папок..."
            className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-lg outline-none focus:border-military-blue"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'all', label: 'Все файлы' },
            { id: 'pdf', label: 'PDF' },
            { id: 'docs', label: 'Документы' },
            { id: 'media', label: 'Презентации' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterType(tab.id)}
              aria-pressed={filterType === tab.id}
              className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-colors ${
                filterType === tab.id
                  ? 'bg-military-blue text-white shadow-2xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          {!isCadet && (
            <button
              type="button"
              onClick={handleCreateFolder}
              disabled={pending || loading || Boolean(loadError)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors shadow-2xs cursor-pointer"
            >
              <FolderPlus className="w-4 h-4 text-amber-600" />
              <span>Создать папку</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={pending || loading || Boolean(loadError)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-military-blue hover:bg-navy-deep rounded-lg transition-colors shadow-2xs"
          >
            <Upload className="w-4 h-4" />
            <span>Загрузить файл</span>
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 px-1">
        <div className="flex min-w-0 items-center gap-1.5 font-medium flex-wrap [overflow-wrap:anywhere]">
          {breadcrumbStack.length > 0 && (
            <button
              type="button"
              onClick={handleNavigateUp}
              className="p-1 rounded hover:bg-slate-200/70 text-slate-600 transition-colors mr-1 cursor-pointer"
              title="На уровень вверх"
            >
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
          )}
          <HardDrive className="w-4 h-4 text-slate-400" />
          <button
            type="button"
            onClick={() => handleNavigateToBreadcrumb(-1)}
            className={`hover:text-military-blue hover:underline cursor-pointer ${breadcrumbStack.length === 0 ? 'text-navy-deep font-bold' : ''}`}
          >
            Хранилище (Корень)
          </button>
          {breadcrumbStack.map((crumb, idx) => {
            const isLast = idx === breadcrumbStack.length - 1;
            return (
              <React.Fragment key={crumb.id}>
                <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
                {isLast ? (
                  <span className="text-navy-deep font-bold">{crumb.name}</span>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleNavigateToBreadcrumb(idx)}
                    className="hover:text-military-blue hover:underline cursor-pointer"
                  >
                    {crumb.name}
                  </button>
                )}
              </React.Fragment>
            );
          })}
        </div>
        {!loading && !loadError && <span className="text-xs text-content-secondary">
          Папок: {filteredFolders.length} • Файлов: {filteredFiles.length}
        </span>}
      </div>

      {loading && <p role="status" className="text-sm text-content-secondary">Загружаем файлы…</p>}
      {loadError && <p role="alert" className="text-sm text-military-red">{loadError}{' '}
        <button type="button" className="underline" onClick={() => setVersion(previous => previous + 1)}>Повторить</button>
      </p>}
      {!loading && !loadError && !filteredFolders.length && !filteredFiles.length && (
        <p role="status" className="rounded-xl border border-surface-border bg-white p-5 text-sm text-content-secondary">
          {search || filterType !== 'all' ? 'По заданным условиям ничего не найдено.' : 'В этой папке пока нет файлов.'}
        </p>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
        {filteredFolders.map((folder) => (
          <div
            key={folder.id}
            className="p-4 rounded-xl border bg-amber-50/40 hover:bg-amber-50 border-amber-200/60 hover:border-amber-300 transition-all flex flex-col justify-between"
          >
            <button type="button" onClick={() => handleOpenFolder(folder)} className="flex min-h-11 items-start gap-3 text-left">
              <span className="w-10 h-10 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                <Folder className="w-5 h-5 fill-amber-600 text-amber-600" />
              </span>
              <span className="min-w-0">
                <span className="text-sm font-bold text-navy-deep [overflow-wrap:anywhere]">
                  {folder.name}
                </span>
              </span>
            </button>
            <div className="mt-3 pt-2.5 border-t border-amber-100 flex items-center justify-between text-xs text-slate-400">
              <span className="text-[10px] uppercase font-mono">Папка</span>
              <button
                type="button"
                disabled={pending}
                onClick={() => handleDeleteFolder(folder.id, folder.name)}
                className="p-1 hover:text-military-red rounded"
                title="Удалить папку"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}

        {filteredFiles.map((file) => (
          <div
            key={file.id}
            className="p-4 rounded-xl border bg-white hover:bg-slate-50 border-surface-border hover:border-slate-300 shadow-2xs transition-all flex flex-col justify-between"
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-blue-50 text-military-blue flex items-center justify-center shrink-0 font-bold text-xs font-mono uppercase">
                {file.extension || 'FILE'}
              </div>
              <div className="min-w-0">
                <h4 className="text-xs font-bold text-navy-deep truncate" title={file.original_name}>
                  {file.original_name}
                </h4>
                <span className="text-[10px] text-slate-400 block mt-0.5">
                  {(file.file_size / (1024 * 1024)).toFixed(1)} МБ
                </span>
              </div>
            </div>

            <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
              <span className="text-[10px] uppercase font-mono">{file.extension}</span>
              <div className="flex items-center gap-1">
                <a
                  href={storageService.getDownloadUrl(file.id)}
                  download={file.original_name}
                  className="p-1 text-slate-400 hover:text-military-blue rounded"
                  title="Скачать файл"
                >
                  <Download className="w-3.5 h-3.5" />
                </a>
                <button
                  type="button"
                  onClick={() => handleDeleteFile(file.id, file.original_name)}
                  disabled={pending}
                  className="p-1 text-slate-400 hover:text-military-red rounded"
                  title="Удалить"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <CreateFolderModal
        isOpen={isCreateFolderOpen}
        onClose={() => setIsCreateFolderOpen(false)}
        onCreate={handleConfirmCreateFolder}
      />
    </div>
  );
};
