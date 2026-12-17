import React, { useState, useEffect, useRef } from 'react';
import { FolderPlus, X, AlertCircle } from 'lucide-react';

interface CreateFolderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (folderName: string) => Promise<void> | void;
}

const FORBIDDEN_CHARS_REGEX = /[/\\:*?"<>|]/;

export const CreateFolderModal: React.FC<CreateFolderModalProps> = ({
  isOpen,
  onClose,
  onCreate,
}) => {
  const [folderName, setFolderName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const element = dialog.current;
    if (!isOpen || !element) return;
    setFolderName('');
    setError(null);
    element.showModal();
    return () => element.close();
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    const trimmed = folderName.trim();

    if (!trimmed) {
      setError('Название папки не может быть пустым');
      return;
    }

    if (FORBIDDEN_CHARS_REGEX.test(trimmed)) {
      setError('Название содержит недопустимые символы (/ \\ : * ? " < > |)');
      return;
    }

    setError(null);
    setIsSubmitting(true);
    try {
      await onCreate(trimmed);
      onClose();
    } catch {
      setError('Не удалось создать папку. Попробуйте еще раз.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <dialog
      ref={dialog}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-xl border border-surface-border bg-white p-0 shadow-xl backdrop:bg-navy-deep/40"
      aria-labelledby="create-folder-title"
      onCancel={(event) => {
        event.preventDefault();
        if (!isSubmitting) onClose();
      }}
    >
        <div className="flex items-center justify-between px-5 py-4 border-b border-surface-border bg-slate-50/50">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
              <FolderPlus className="w-4 h-4" />
            </div>
            <h3 id="create-folder-title" className="text-sm font-bold text-navy-deep">Создать новую папку</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors"
            aria-label="Закрыть"
            disabled={isSubmitting}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label htmlFor="folder-name" className="block text-xs font-semibold text-content-secondary uppercase tracking-wider mb-1.5">
              Название папки
            </label>
            <input
              id="folder-name"
              autoFocus
              disabled={isSubmitting}
              type="text"
              value={folderName}
              onChange={(e) => {
                setFolderName(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Например: Методические материалы по тактике"
              className="w-full px-3.5 py-2 text-xs sm:text-sm border border-slate-300 rounded-lg outline-none focus:border-military-blue focus:ring-1 focus:ring-military-blue transition-colors text-navy-deep"
            />
            {error && (
              <div role="alert" className="flex items-center gap-1.5 mt-2 text-xs text-military-red animate-fade-in">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
            >
              Отмена
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !folderName.trim()}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-military-blue hover:bg-navy-deep rounded-lg transition-colors shadow-xs disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {isSubmitting ? 'Создание...' : 'Создать папку'}
            </button>
          </div>
        </form>
    </dialog>
  );
};
